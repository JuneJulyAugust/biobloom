"""Run local model-review CLIs with resumable output and fallback handling."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import re
import subprocess
import time
from typing import Callable
from typing import Sequence
from typing import Union

import fire
from loguru import logger
import yaml


OutputMode = str
Executor = Callable[..., subprocess.CompletedProcess[str]]

CAPACITY_MARKERS = (
    "MODEL_CAPACITY_EXHAUSTED",
    "RESOURCE_EXHAUSTED",
    "No capacity available",
    "rateLimitExceeded",
)


@dataclass(frozen=True)
class ModelCommand:
    argv: list[str]
    output_mode: OutputMode


@dataclass(frozen=True)
class PromptRunResult:
    prompt_path: str
    output_path: str
    status: str
    provider_model: str
    attempts: int


def is_capacity_exhaustion(text: str) -> bool:
    """Return true when CLI output indicates model capacity exhaustion."""
    return any(marker in text for marker in CAPACITY_MARKERS)


def build_model_command(
    *,
    model: str,
    provider_model: str,
    output_path: Union[str, Path],
    disable_agent_plugins: bool = True,
) -> ModelCommand:
    """Build a non-interactive local CLI command for one reviewer."""
    output = str(output_path)
    if model == "codex":
        argv = [
            "codex",
            "exec",
            "--model",
            provider_model,
            "-c",
            'model_reasoning_effort="high"',
            "--output-last-message",
            output,
            "-",
        ]
        if disable_agent_plugins:
            argv.insert(2, "--ignore-user-config")
        return ModelCommand(
            argv=argv,
            output_mode="codex_last_message",
        )
    if model == "claude":
        argv = ["claude", "--print"]
        if provider_model != "default":
            argv.extend(["--model", provider_model])
        argv.extend(["--effort", "medium"])
        if disable_agent_plugins:
            argv.extend(["--bare", "--disable-slash-commands"])
        return ModelCommand(
            argv=argv,
            output_mode="stdout",
        )
    if model == "gemini":
        argv = ["gemini", "--model", provider_model, "--prompt", ""]
        if disable_agent_plugins:
            argv[1:1] = ["--extensions", ""]
        return ModelCommand(
            argv=argv,
            output_mode="stdout",
        )
    raise ValueError(f"Unsupported model reviewer: {model}")


def run_prompt_pack(
    *,
    prompt_path: Union[str, Path],
    batch_root: Union[str, Path],
    model: str,
    provider_models: Sequence[str],
    max_attempts: int = 3,
    retry_seconds: float = 60,
    cooldown_seconds: float = 0,
    skip_existing: bool = True,
    disable_agent_plugins: bool = True,
    executor: Executor = subprocess.run,
) -> PromptRunResult:
    """Run one prompt pack through one model reviewer."""
    if max_attempts <= 0:
        raise ValueError("max_attempts must be positive")
    if not provider_models:
        raise ValueError("provider_models must not be empty")

    prompt = Path(prompt_path)
    batch = Path(batch_root)
    output_path = batch / model / "raw" / f"{prompt.stem}.yaml"
    log_dir = batch / model / "logs"
    failure_dir = batch / model / "failures"
    output_path.parent.mkdir(parents=True, exist_ok=True)
    log_dir.mkdir(parents=True, exist_ok=True)
    failure_dir.mkdir(parents=True, exist_ok=True)

    if skip_existing and output_path.exists() and output_path.stat().st_size > 0:
        validation_error = _validate_review_yaml_file(output_path, model=model)
        if not validation_error:
            logger.info("Skipping existing output {}", output_path)
            return PromptRunResult(str(prompt), str(output_path), "skipped", provider_models[0], 0)
        logger.warning("Removing invalid existing output {}: {}", output_path, validation_error)
        output_path.unlink()

    prompt_text = prompt.read_text(encoding="utf-8")
    attempts = 0
    last_error = ""

    for provider_model in provider_models:
        command = build_model_command(
            model=model,
            provider_model=provider_model,
            output_path=output_path,
            disable_agent_plugins=disable_agent_plugins,
        )
        for attempt in range(1, max_attempts + 1):
            attempts += 1
            logger.info("Running {} on {} with {} attempt {}", model, prompt.name, provider_model, attempt)
            if command.output_mode == "codex_last_message" and output_path.exists():
                output_path.unlink()

            result = executor(
                command.argv,
                input=prompt_text,
                text=True,
                capture_output=True,
            )
            combined_output = f"{getattr(result, 'stdout', '')}\n{getattr(result, 'stderr', '')}"
            _write_attempt_log(log_dir, prompt.stem, provider_model, attempt, combined_output)

            if result.returncode == 0:
                if command.output_mode == "stdout":
                    _write_success_output(output_path, getattr(result, "stdout", ""))
                if output_path.exists() and output_path.stat().st_size > 0:
                    validation_error = _validate_review_yaml_file(output_path, model=model)
                    if validation_error:
                        output_path.unlink()
                        last_error = validation_error
                    else:
                        if cooldown_seconds:
                            time.sleep(cooldown_seconds)
                        return PromptRunResult(
                            str(prompt),
                            str(output_path),
                            "complete",
                            provider_model,
                            attempts,
                        )
                else:
                    last_error = f"Command succeeded but wrote no output: {output_path}"
            else:
                last_error = combined_output

            if not last_error:
                last_error = f"Command succeeded but wrote invalid output: {output_path}"

            if result.returncode == 0 and not is_capacity_exhaustion(last_error):
                logger.warning("Invalid {} output for {}: {}", model, prompt.name, last_error)

            if is_capacity_exhaustion(last_error):
                logger.warning("{} capacity exhausted for {}", provider_model, prompt.name)
                break
            if attempt < max_attempts and retry_seconds:
                time.sleep(retry_seconds)

    failure_path = failure_dir / f"{prompt.stem}.txt"
    failure_path.write_text(last_error, encoding="utf-8")
    logger.error("Failed {} after {} attempts; wrote {}", prompt.name, attempts, failure_path)
    return PromptRunResult(str(prompt), str(output_path), "failed", provider_models[-1], attempts)


def run_model_review_batch(
    *,
    batch_root: Union[str, Path],
    model: str,
    provider_models: Sequence[str],
    max_attempts: int = 3,
    retry_seconds: float = 60,
    cooldown_seconds: float = 0,
    skip_existing: bool = True,
    disable_agent_plugins: bool = True,
) -> dict[str, int]:
    """Run every prompt pack in a batch for one model reviewer."""
    batch = Path(batch_root)
    prompts = sorted((batch / "prompts").glob("*.md"))
    summary = {"complete": 0, "skipped": 0, "failed": 0}
    for prompt in prompts:
        result = run_prompt_pack(
            prompt_path=prompt,
            batch_root=batch,
            model=model,
            provider_models=provider_models,
            max_attempts=max_attempts,
            retry_seconds=retry_seconds,
            cooldown_seconds=cooldown_seconds,
            skip_existing=skip_existing,
            disable_agent_plugins=disable_agent_plugins,
        )
        summary[result.status] = summary.get(result.status, 0) + 1
    return summary


class ModelReviewRunnerCli:
    """CLI for running local model reviewers over prepared prompt packs."""

    def run_model(
        self,
        batch_root: str = "wiki/usabo-open-exam/model-reviews/batch-001",
        model: str = "gemini",
        provider_models: str = "gemini-3.1-pro-preview",
        max_attempts: int = 3,
        retry_seconds: float = 60,
        cooldown_seconds: float = 0,
        skip_existing: bool = True,
        disable_agent_plugins: bool = True,
    ) -> dict[str, int]:
        """Run one reviewer over all prompt packs in a batch."""
        return run_model_review_batch(
            batch_root=batch_root,
            model=model,
            provider_models=_parse_provider_models(provider_models),
            max_attempts=max_attempts,
            retry_seconds=retry_seconds,
            cooldown_seconds=cooldown_seconds,
            skip_existing=skip_existing,
            disable_agent_plugins=disable_agent_plugins,
        )


def main() -> None:
    fire.Fire(ModelReviewRunnerCli)


def _parse_provider_models(provider_models: Union[str, Sequence[str]]) -> list[str]:
    if isinstance(provider_models, str):
        return [item.strip() for item in provider_models.split(",") if item.strip()]
    return [str(item) for item in provider_models]


def _write_attempt_log(log_dir: Path, prompt_stem: str, provider_model: str, attempt: int, text: str) -> None:
    safe_provider = provider_model.replace("/", "_")
    path = log_dir / f"{prompt_stem}.{safe_provider}.attempt-{attempt}.log"
    path.write_text(text, encoding="utf-8")


def _write_success_output(output_path: Path, text: str) -> None:
    temporary_path = output_path.with_suffix(output_path.suffix + ".tmp")
    temporary_path.write_text(_normalize_review_output(text), encoding="utf-8")
    temporary_path.replace(output_path)


def _normalize_review_output(text: str) -> str:
    stripped = text.strip()
    match = re.fullmatch(r"```(?:yaml|yml)?\s*\n(?P<body>.*)\n```", stripped, flags=re.DOTALL)
    if match:
        return match.group("body").rstrip() + "\n"
    return text


def _validate_review_yaml_file(path: Path, *, model: str) -> str:
    try:
        documents = [document for document in yaml.safe_load_all(path.read_text(encoding="utf-8")) if document]
    except yaml.YAMLError as exc:
        return f"Invalid review YAML in {path}: {exc}"

    if not documents:
        return f"Invalid review YAML in {path}: no YAML documents found"

    for index, document in enumerate(documents, start=1):
        if not isinstance(document, dict):
            return f"Invalid review YAML in {path}: document {index} is not a mapping"
        if not document.get("question_id"):
            return f"Invalid review YAML in {path}: document {index} missing question_id"
        if document.get("model_name") != model:
            return (
                f"Invalid review YAML in {path}: document {index} model_name "
                f"{document.get('model_name')!r} does not match {model!r}"
            )

    return ""


if __name__ == "__main__":
    main()

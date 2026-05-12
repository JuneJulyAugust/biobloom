from pathlib import Path

from biobloom.model_review_runner import build_model_command
from biobloom.model_review_runner import is_capacity_exhaustion
from biobloom.model_review_runner import run_prompt_pack


class FakeProcess:
    def __init__(self, returncode: int, stdout: str = "", stderr: str = ""):
        self.returncode = returncode
        self.stdout = stdout
        self.stderr = stderr


def test_is_capacity_exhaustion_detects_gemini_preview_429():
    error_text = """
    status: RESOURCE_EXHAUSTED
    reason: MODEL_CAPACITY_EXHAUSTED
    message: No capacity available for model gemini-3.1-pro-preview on the server
    """

    assert is_capacity_exhaustion(error_text)


def test_build_model_command_uses_noninteractive_gemini_prompt_mode(tmp_path):
    command = build_model_command(
        model="gemini",
        provider_model="gemini-3.1-pro-preview",
        output_path=tmp_path / "pack-001.yaml",
    )

    assert command.argv == [
        "gemini",
        "--extensions",
        "",
        "--model",
        "gemini-3.1-pro-preview",
        "--prompt",
        "",
    ]
    assert command.output_mode == "stdout"


def test_build_model_command_disables_codex_user_config_for_reviews(tmp_path):
    command = build_model_command(
        model="codex",
        provider_model="gpt-5.5",
        output_path=tmp_path / "pack-001.yaml",
    )

    assert "--ignore-user-config" in command.argv
    assert command.argv.index("--ignore-user-config") > command.argv.index("exec")


def test_build_model_command_disables_claude_plugins_for_reviews(tmp_path):
    command = build_model_command(
        model="claude",
        provider_model="opus",
        output_path=tmp_path / "pack-001.yaml",
    )

    assert "--bare" in command.argv
    assert "--disable-slash-commands" in command.argv


def test_build_model_command_can_use_claude_default_model(tmp_path):
    command = build_model_command(
        model="claude",
        provider_model="default",
        output_path=tmp_path / "pack-001.yaml",
        disable_agent_plugins=False,
    )

    assert command.argv == ["claude", "--print", "--effort", "medium"]


def test_build_model_command_can_leave_agent_plugins_enabled(tmp_path):
    command = build_model_command(
        model="gemini",
        provider_model="gemini-3.1-pro-preview",
        output_path=tmp_path / "pack-001.yaml",
        disable_agent_plugins=False,
    )

    assert "--extensions" not in command.argv


def test_run_prompt_pack_falls_back_after_capacity_error(tmp_path):
    prompt = tmp_path / "prompts" / "pack-001.md"
    prompt.parent.mkdir()
    prompt.write_text("prompt body", encoding="utf-8")
    calls = []

    def fake_executor(argv, *, input, text, capture_output):
        calls.append(argv)
        if "gemini-3.1-pro-preview" in argv:
            return FakeProcess(
                returncode=1,
                stderr="MODEL_CAPACITY_EXHAUSTED: No capacity available",
            )
        return FakeProcess(returncode=0, stdout="model_name: gemini\nquestion_id: 2024-Q02\n")

    result = run_prompt_pack(
        prompt_path=prompt,
        batch_root=tmp_path,
        model="gemini",
        provider_models=["gemini-3.1-pro-preview", "gemini-3.0-pro"],
        max_attempts=1,
        retry_seconds=0,
        executor=fake_executor,
    )

    assert result.status == "complete"
    assert result.provider_model == "gemini-3.0-pro"
    assert (
        tmp_path / "gemini" / "raw" / "pack-001.yaml"
    ).read_text(encoding="utf-8") == "model_name: gemini\nquestion_id: 2024-Q02\n"
    assert calls == [
        ["gemini", "--extensions", "", "--model", "gemini-3.1-pro-preview", "--prompt", ""],
        ["gemini", "--extensions", "", "--model", "gemini-3.0-pro", "--prompt", ""],
    ]


def test_run_prompt_pack_rejects_successful_non_yaml_review_output(tmp_path):
    prompt = tmp_path / "prompts" / "pack-001.md"
    prompt.parent.mkdir()
    prompt.write_text("prompt body", encoding="utf-8")

    def fake_executor(argv, *, input, text, capture_output):
        return FakeProcess(returncode=0, stdout="Ready. Await instruction.")

    result = run_prompt_pack(
        prompt_path=prompt,
        batch_root=tmp_path,
        model="gemini",
        provider_models=["gemini-3.1-pro-preview"],
        max_attempts=1,
        retry_seconds=0,
        executor=fake_executor,
    )

    assert result.status == "failed"
    assert not (tmp_path / "gemini" / "raw" / "pack-001.yaml").exists()
    failure = tmp_path / "gemini" / "failures" / "pack-001.txt"
    assert "Invalid review YAML" in failure.read_text(encoding="utf-8")


def test_run_prompt_pack_strips_single_markdown_yaml_fence(tmp_path):
    prompt = tmp_path / "prompts" / "pack-001.md"
    prompt.parent.mkdir()
    prompt.write_text("prompt body", encoding="utf-8")

    def fake_executor(argv, *, input, text, capture_output):
        return FakeProcess(
            returncode=0,
            stdout="""```yaml
model_name: gemini
question_id: 2024-Q02
```
""",
        )

    result = run_prompt_pack(
        prompt_path=prompt,
        batch_root=tmp_path,
        model="gemini",
        provider_models=["gemini-3.1-pro-preview"],
        max_attempts=1,
        retry_seconds=0,
        executor=fake_executor,
    )

    assert result.status == "complete"
    assert (
        tmp_path / "gemini" / "raw" / "pack-001.yaml"
    ).read_text(encoding="utf-8") == "model_name: gemini\nquestion_id: 2024-Q02\n"


def test_run_prompt_pack_reruns_invalid_existing_output(tmp_path):
    prompt = tmp_path / "prompts" / "pack-001.md"
    prompt.parent.mkdir()
    prompt.write_text("prompt body", encoding="utf-8")
    output = tmp_path / "gemini" / "raw" / "pack-001.yaml"
    output.parent.mkdir(parents=True)
    output.write_text("# previous invalid output\n", encoding="utf-8")

    calls = []

    def fake_executor(argv, *, input, text, capture_output):
        calls.append(argv)
        return FakeProcess(returncode=0, stdout="model_name: gemini\nquestion_id: 2024-Q02\n")

    result = run_prompt_pack(
        prompt_path=prompt,
        batch_root=tmp_path,
        model="gemini",
        provider_models=["gemini-3.1-pro-preview"],
        max_attempts=1,
        retry_seconds=0,
        executor=fake_executor,
    )

    assert result.status == "complete"
    assert calls == [["gemini", "--extensions", "", "--model", "gemini-3.1-pro-preview", "--prompt", ""]]
    assert output.read_text(encoding="utf-8") == "model_name: gemini\nquestion_id: 2024-Q02\n"

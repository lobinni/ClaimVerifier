"""Static checks over the repository layout, docs, samples and reader.

These keep the promised structure honest: one place where a contract address
lives, documentation that is present, samples that stay unpopulated, and a
reader that never prints source code.
"""

import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

REQUIRED_DOCS = [
    "README.md",
    "docs/architecture.md",
    "docs/contract-api.md",
    "docs/deployment.md",
    "docs/live-testing.md",
    "docs/evidence-bundle.md",
    "docs/configuration.md",
    "docs/github-vercel.md",
    "docs/manual-testing.md",
    "deployments/README.md",
    "templates/README.md",
    "templates/claim-brief.md",
    "templates/deployment-checklist.md",
    "templates/live-test-report.md",
    "templates/manual-test-checklist.md",
    "samples/README.md",
    "skill/SKILL.md",
    "LICENSE",
]

REQUIRED_SOURCE = [
    "contracts/claim_verifier.py",
    "tests/test_claim_rules.py",
    "tests/test_contract_flow.py",
    "tests/test_live_contract.py",
    "scripts/check.sh",
    "scripts/scan_secrets.py",
    "scripts/read_case.mjs",
    "scripts/write_case.mjs",
    "src/config/registry.ts",
]

ADDRESS_PATTERN = re.compile(r"0x[0-9a-fA-F]{40}")


def read(relative_path):
    with open(os.path.join(ROOT, relative_path), "r", encoding="utf-8") as handle:
        return handle.read()


def test_required_files_exist():
    for relative_path in REQUIRED_DOCS + REQUIRED_SOURCE:
        assert os.path.isfile(os.path.join(ROOT, relative_path)), relative_path


def test_registry_is_the_single_source_of_addresses():
    registry = json.loads(read("deployments/registry.json"))
    assert registry["defaultNetwork"] in registry["networks"]
    for name, network in registry["networks"].items():
        assert network["label"]
        assert network["explorer"].startswith("http")
        claim = network["contracts"]["claimVerifier"]
        assert claim["status"] in {"not-deployed", "deployed"}
        if claim["address"] is not None:
            assert ADDRESS_PATTERN.fullmatch(claim["address"]), name

    # No other source file pins an address.
    offenders = []
    for base, _dirs, files in os.walk(os.path.join(ROOT, "src")):
        for file_name in files:
            if not file_name.endswith((".ts", ".tsx")):
                continue
            path = os.path.join(base, file_name)
            with open(path, "r", encoding="utf-8") as handle:
                content = handle.read()
            if "registry" in file_name:
                continue
            for match in ADDRESS_PATTERN.findall(content):
                offenders.append((os.path.relpath(path, ROOT), match))
    assert offenders == [], offenders


def test_reader_never_prints_source_code():
    app_dir = os.path.join(ROOT, "src", "app")
    component_dir = os.path.join(ROOT, "src", "components")
    scanned = []
    for root in (app_dir, component_dir):
        for directory, _subdirs, file_names in os.walk(root):
            for file_name in file_names:
                if file_name.endswith((".ts", ".tsx")):
                    scanned.append(os.path.join(directory, file_name))

    assert scanned, "no reader files found"
    for path in sorted(scanned):
        with open(path, "r", encoding="utf-8") as handle:
            content = handle.read()
        relative = os.path.relpath(path, ROOT)
        assert "<pre" not in content, relative
        assert "```" not in content, relative
        assert "language-" not in content, relative
        assert "<code" not in content, relative


def test_samples_stay_unpopulated():
    samples_dir = os.path.join(ROOT, "samples")
    sample_files = [
        name for name in os.listdir(samples_dir) if name.endswith(".json")
    ]
    assert sample_files, "no sample files found"
    for name in sample_files:
        payload = json.loads(read(os.path.join("samples", name)))
        blob = json.dumps(payload).lower()
        assert "placeholder" in blob or "replace" in blob, name
        assert "61999" not in blob, name
        assert "studionet chain identifier" not in blob, name


def test_templates_are_guides_not_answers():
    for name in ("templates/claim-brief.md", "templates/live-test-report.md"):
        content = read(name)
        assert "TODO" in content or "FILL" in content, name


def test_check_script_covers_contract_and_reader():
    script = read("scripts/check.sh")
    assert "pytest" in script
    assert "scan_secrets" in script
    assert "npm run build" in script


def test_no_secret_committed():
    for relative_path in ("deployments/registry.json", ".env.example"):
        if not os.path.isfile(os.path.join(ROOT, relative_path)):
            continue
        content = read(relative_path)
        assert "PRIVATE_KEY" not in content.upper() or "unset" in content.lower()


def test_contract_declares_its_dependency_pin():
    contract = read("contracts/claim_verifier.py")
    assert contract.startswith("# {")
    assert "py-genlayer:" in contract
    assert "Depends" in contract

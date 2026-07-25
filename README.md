# Codex Project Harness

어떤 코드베이스에서도 Codex가 같은 방식으로 프로젝트를 계획하고,
구현하고, 검증하고, 리뷰하고, 유지보수하도록 만드는 재사용형
하네스입니다.

핵심 흐름:

```text
$harness-interview
  → $harness-spec
  → $harness-implement
  → $harness-verify
  → $harness-review
  → $harness-ship
```

하네스는 두 방식으로 사용할 수 있습니다.

## 1. 전역 설치 — 이 컴퓨터의 모든 프로젝트에서 사용

이 저장소에서 다음을 실행합니다.

```bash
node scripts/install-global.mjs install
```

설치기는 기존 설정을 지우지 않고 다음만 추가합니다.

- `~/.agents/skills/harness-*` 심볼릭 링크
- `~/.codex/AGENTS.md`의 marker 구역
- `~/.codex/hooks.json`의 하네스 훅
- `~/.local/bin/codex-harness`

설치 후 Codex를 새 작업으로 열고, 대상 프로젝트에서 한 번만 실행합니다.

```bash
cd /path/to/my-project
codex-harness init .
```

Codex의 `/hooks`에서 새 전역 훅을 검토·승인한 다음
`$harness-interview`, `$harness-spec`처럼 사용합니다.

전역 설치 상태 확인:

```bash
node scripts/install-global.mjs status
```

전역 항목만 안전하게 제거:

```bash
node scripts/install-global.mjs uninstall
```

## 2. 이동식 설치 — 프로젝트에 복사해서 사용

다른 컴퓨터나 팀 저장소에서 전역 설치 없이 쓰려면:

```bash
node /path/to/codex-project-harness/scripts/harness.mjs init --portable /path/to/my-project
```

이 명령은 대상 프로젝트에 다음을 복사합니다.

```text
.agents/skills/harness-*/   # Codex가 자동 발견하는 스킬
.codex/hooks.json           # 프로젝트 로컬 훅
.codex-harness/             # 검증 설정과 실행 스크립트
spec/                       # mission/spec 템플릿
decisions/                  # 설계 결정 기록
learnings/                  # 프로젝트 배움 기록
AGENTS.md                    # 기존 내용 보존 + 하네스 구역 병합
```

따라서 위 파일들을 커밋한 프로젝트를 복제하거나 다른 프로젝트로
복사하면 그대로 Codex 하네스로 사용할 수 있습니다. 단순 `cp`보다
`init --portable`을 권장하는 이유는 기존 `AGENTS.md`와 hooks 설정을
안전하게 병합하기 때문입니다.

## 프로젝트 초기화가 하는 일

`codex-harness init`은 저장소를 분석해 사용할 수 있는 검증 명령을
`.codex-harness/config.json`에 기록합니다.

- JavaScript/TypeScript: package manager와 package scripts 감지
- Python: pytest, Ruff, mypy 설정 감지
- Rust: fmt, clippy, test
- Go: vet, test
- 공통: `git diff --check`

확인하거나 직접 수정해도 됩니다.

```bash
codex-harness status .
node .codex-harness/scripts/verify-project.mjs
```

## 주요 스킬

| 스킬 | 역할 |
|---|---|
| `$harness-init` | 현재 프로젝트에 하네스 초기화 |
| `$harness-interview` | 제품/프로젝트 미션 정의 |
| `$harness-spec` | 기능 범위와 완료 기준 확정 |
| `$harness-implement` | 승인된 스펙을 작은 단계로 구현 |
| `$harness-verify` | 검증 실패를 고쳐 모두 통과 |
| `$harness-review` | 변경 파일에 맞는 전문가 리뷰 |
| `$harness-ship` | 검증·리뷰 후 커밋/푸시/릴리스 |
| `$harness-learn` | 반복할 가치가 있는 배움 기록 |
| `$harness-decision` | 설계 결정과 대안 기록 |
| `$harness-architecture` | 단순하고 되돌리기 쉬운 구조 선택 |
| `$harness-help` | 현재 상태에 맞는 다음 단계 안내 |

## 업데이트

전역 설치는 이 저장소를 가리키는 심볼릭 링크를 사용하므로, 저장소를
업데이트하면 스킬도 즉시 갱신됩니다. Codex가 변경을 못 본다면 새
작업을 시작하거나 앱을 다시 여세요.

다른 도구가 `~/.codex/AGENTS.md`를 재생성했다면 전역 가이던스 marker가
사라질 수 있습니다. 이 경우 `node scripts/install-global.mjs install`을
다시 실행하면 기존 내용을 보존하면서 하네스 구역만 복구됩니다.

이동식 설치는 복사본이므로 새 버전을 반영할 때 다음을 실행합니다.

```bash
node scripts/harness.mjs init --portable --refresh /path/to/my-project
```

`--refresh`는 `harness-*` 스킬과 하네스 소유 스크립트만 갱신하며,
mission/spec/decision/learning 내용과 하네스 밖의 파일은 보존합니다.

## 훅 신뢰

Codex는 새롭거나 변경된 프로젝트 훅을 자동으로 실행하지 않습니다.
프로젝트를 신뢰한 다음 Codex의 `/hooks`에서 하네스 훅 내용을 확인하고
승인하세요.

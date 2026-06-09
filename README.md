# lib-seat-click

아두이노 IR 리모컨 입력을 받아 인덕대학교 도서관 좌석 예약 API 요청으로 연결하는 프로젝트입니다.

## 프로젝트 방향

이 프로젝트는 도서관 예약 서비스를 직접 구현하지 않습니다.
아두이노에서 받은 리모컨 입력을 Express 서버로 전달하고, 서버가 기존 도서관 API를 호출하는 구조를 목표로 합니다.

```text
IR 리모컨
  -> Arduino
  -> Serial 통신
  -> Express 서버
  -> 인덕대학교 도서관 API
```

## 아두이노

현재 스케치 파일:

```text
arduino/lib_seat_click/lib_seat_click.ino
```

현재 코드는 완성 코드가 아니라 IR 리모컨 입력값과 Serial 통신 구조를 확인하기 위한 참고용 코드입니다.

현재 Serial 출력 예시:

```text
INPUT:STUDENT_ID:START
INPUT:STUDENT_ID:<입력된_자리수>
INPUT:STUDENT_ID:CANCEL
IGNORED:NOT_INPUT_MODE
TOGGLE:<좌석번호>:<학번>
```

예시:

```text
INPUT:STUDENT_ID:START
INPUT:STUDENT_ID:1
INPUT:STUDENT_ID:2
INPUT:STUDENT_ID:3
INPUT:STUDENT_ID:4
INPUT:STUDENT_ID:5
INPUT:STUDENT_ID:6
INPUT:STUDENT_ID:7
INPUT:STUDENT_ID:8
INPUT:STUDENT_ID:9
INPUT:STUDENT_ID:10
TOGGLE:164:2026001571
```

## 리모컨 버튼

```text
0  : 0xE916FF00
1  : 0xF30CFF00
2  : 0xE718FF00
3  : 0xA15EFF00
4  : 0xF708FF00
5  : 0xE31CFF00
6  : 0xA55AFF00
7  : 0xBD42FF00
8  : 0xAD52FF00
9  : 0xB54AFF00
EQ : 0xF609FF00
```

EQ 버튼은 학번 입력 시작/취소 버튼으로 사용합니다.
학번 10자리가 입력되면 예약/취소 요청이 자동으로 전송됩니다.

## 입력 흐름

좌석 번호는 아두이노 코드에 고정합니다.
현재 기본 좌석 번호는 `164`입니다.

```text
EQ 버튼
  -> 학번 입력 모드 시작

숫자 10자리 입력
  -> TOGGLE:164:<학번> Serial 전송
  -> 학번 입력 모드 종료

입력 중 EQ 버튼
  -> 입력 취소
  -> 대기 상태로 복귀
```

## Express 서버

서버 코드 위치:

```text
server/
```

설치:

```bash
cd server
npm install
```

환경변수 파일 생성:

```bash
cp .env.example .env
```

`.env`에서 `SERIAL_PORT_PATH`, `LIBRARY_SESSION_ID` 값을 현재 환경에 맞게 수정합니다.

실행:

```bash
npm run dev
```

Arduino 포트 확인:

```bash
ls /dev/cu.*
```

Arduino Serial 통신을 켜서 실행:

```bash
npm run dev
```

Serial 통신 기본 baud rate는 Arduino 코드와 같은 `9600`입니다.
필요하면 `.env`의 `SERIAL_BAUD_RATE`로 바꿀 수 있습니다.

상태 확인:

```http
GET /health
```

현재 도서관 API 연동은 mock 상태입니다.
실제 인덕대학교 도서관 API 요청은 `server/src/library-api.js`에서 교체할 예정입니다.

## TODO

다음 작업 목록은 `TODO.md`에 정리합니다.

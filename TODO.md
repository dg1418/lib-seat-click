# TODO

## Arduino

- 실제 Arduino IDE에서 `arduino/lib_seat_click/lib_seat_click.ino` 컴파일 확인
- IR 리모컨으로 `EQ -> 학번 10자리` 입력 테스트
- Serial Monitor에서 `TOGGLE:164:<학번>` 출력 확인

## Express

- `serialport` 패키지 추가 완료
- Arduino Serial 수신 모듈 작성 완료
- Arduino USB 포트 연결
- Arduino Serial 메시지를 줄 단위로 읽기
- `TOGGLE:<좌석번호>:<학번>` 명령 파싱
- Serial 입력 처리 흐름과 `command-handler` 연결 완료

## 인덕대학교 도서관 API

- 실제 좌석 예약 요청 구현
  - `GET https://seat.induk.ac.kr/Clicker/ReadingRoomAction`
  - query:
    - `ActionCode=0`
    - `SeatId=<seatId>`
    - `UserId=<studentId>`
    - `UserPass=1`
    - `DeviceName=desktop`
    - `Kiosk=false`
    - `Guid=<sessionGuid>`

- 실제 좌석 배정취소 요청 구현
  - `GET https://seat.induk.ac.kr/Clicker/ReleaseReadingSeat`
  - query:
    - `SeatId=<seatId>`
    - `UserId=<studentId>`
    - `UserPass=1`
    - `DeviceName=desktop`
    - `Kiosk=false`

- 좌석번호와 실제 `SeatId` 매핑 방식 결정
  - 예: 사용자에게 보이는 좌석 `164`
  - 실제 API SeatId `20240206144904761`

- 예약/취소 구분 방식 결정
  - 현재 Arduino 명령은 `TOGGLE:<좌석번호>:<학번>`
  - 실제 API에서는 예약과 취소 엔드포인트가 분리되어 있음
  - 방법 후보:
    - 먼저 현재 좌석 상태를 조회한 뒤 예약/취소 결정
    - 버튼을 예약/취소 2개로 분리
    - 서버에서 최근 상태를 임시 저장

- `Guid` 획득 방식 확인
  - 홈페이지 접속 시 발급되는 세션값인지 확인
  - 매 요청마다 필요한지 확인
  - 공개 레포에는 실제 `Guid` 값을 커밋하지 않기

## 보안/주의

- 학번은 입력값으로만 사용하고 로그에는 필요한 경우에만 출력
- 실제 API URL에 세션성 값이 포함될 수 있으므로 README나 코드에 실제 Guid를 그대로 저장하지 않기
- 학교 API가 막히거나 인증이 달라지면 mock 예약 로직으로 대체

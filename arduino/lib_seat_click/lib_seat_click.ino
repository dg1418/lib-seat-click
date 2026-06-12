#include <IRremote.h>

#define IR_RECEIVE_PIN 8
#define LED_PIN 9
#define RELAY_PIN 10

const String SEAT_ID = "24";
const int STUDENT_ID_LENGTH = 10;
const int RELAY_ON_STATE = HIGH;
const int RELAY_OFF_STATE = LOW;

const unsigned long REMOTE_0 = 0xE916FF00;
const unsigned long REMOTE_1 = 0xF30CFF00;
const unsigned long REMOTE_2 = 0xE718FF00;
const unsigned long REMOTE_3 = 0xA15EFF00;
const unsigned long REMOTE_4 = 0xF708FF00;
const unsigned long REMOTE_5 = 0xE31CFF00;
const unsigned long REMOTE_6 = 0xA55AFF00;
const unsigned long REMOTE_7 = 0xBD42FF00;
const unsigned long REMOTE_8 = 0xAD52FF00;
const unsigned long REMOTE_9 = 0xB54AFF00;
const unsigned long REMOTE_EQ = 0xF609FF00;

enum InputMode {
  WAITING,
  INPUT_STUDENT_ID
};

InputMode mode = WAITING;
String studentIdInput = "";
String serverCommandInput = "";

void setup() {
  IrReceiver.begin(IR_RECEIVE_PIN, ENABLE_LED_FEEDBACK);
  pinMode(LED_PIN, OUTPUT);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, RELAY_OFF_STATE);
  Serial.begin(9600);
}

void loop() {
  handleServerCommands();

  if (IrReceiver.decode()) {
    unsigned long data = IrReceiver.decodedIRData.decodedRawData;

    handleRemoteInput(data);

    delay(30);
    IrReceiver.resume();
  }
}

void handleServerCommands() {
  while (Serial.available() > 0) {
    char value = Serial.read();

    if (value == '\r') {
      continue;
    }

    if (value == '\n') {
      processServerCommand(serverCommandInput);
      serverCommandInput = "";
      continue;
    }

    serverCommandInput += value;
  }
}

void processServerCommand(String command) {
  command.trim();

  if (command == "RELAY:ON") {
    digitalWrite(RELAY_PIN, RELAY_ON_STATE);
    Serial.println("ACK:RELAY:ON");
    return;
  }

  if (command == "RELAY:OFF") {
    digitalWrite(RELAY_PIN, RELAY_OFF_STATE);
    Serial.println("ACK:RELAY:OFF");
    return;
  }
}

void handleRemoteInput(unsigned long data) {
  if (data == REMOTE_EQ) {
    handleActionButton();
    return;
  }

  int digit = remoteDataToDigit(data);

  if (digit >= 0) {
    handleDigitInput(digit);
  }
}

void handleActionButton() {
  if (mode == WAITING) {
    mode = INPUT_STUDENT_ID;
    studentIdInput = "";
    digitalWrite(LED_PIN, HIGH);
    Serial.println("INPUT:STUDENT_ID:START");
    return;
  }

  studentIdInput = "";
  mode = WAITING;
  digitalWrite(LED_PIN, LOW);
  Serial.println("INPUT:STUDENT_ID:CANCEL");
}

void handleDigitInput(int digit) {
  if (mode != INPUT_STUDENT_ID) {
    Serial.println("IGNORED:NOT_INPUT_MODE");
    return;
  }

  studentIdInput += String(digit);

  Serial.print("INPUT:STUDENT_ID:");
  Serial.println(studentIdInput.length());

  if (studentIdInput.length() >= STUDENT_ID_LENGTH) {
    sendToggleCommand();
  }
}

int remoteDataToDigit(unsigned long data) {
  if (data == REMOTE_0) return 0;
  if (data == REMOTE_1) return 1;
  if (data == REMOTE_2) return 2;
  if (data == REMOTE_3) return 3;
  if (data == REMOTE_4) return 4;
  if (data == REMOTE_5) return 5;
  if (data == REMOTE_6) return 6;
  if (data == REMOTE_7) return 7;
  if (data == REMOTE_8) return 8;
  if (data == REMOTE_9) return 9;

  return -1;
}

void sendToggleCommand() {
  Serial.print("TOGGLE:");
  Serial.print(SEAT_ID);
  Serial.print(":");
  Serial.println(studentIdInput);

  studentIdInput = "";
  mode = WAITING;
  digitalWrite(LED_PIN, LOW);
}

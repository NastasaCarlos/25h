# V2 SMART CAR - ESP32-WROOM-32

Starter project for an ESP32-WROOM-32 development board, using PlatformIO
with the Arduino framework.

## Build and upload

Open this folder in VS Code with the PlatformIO extension installed.

- Build: `pio run`
- Upload: `pio run --target upload`
- Serial monitor: `pio device monitor`

The board is configured as `esp32dev`, the PlatformIO board definition
commonly used for ESP32-WROOM-32 development boards.

## Robot connection

The firmware currently confirms startup over the serial monitor. The
`3V`, `GND`, `CLK`, `DATA`, `CMD`, and `ATT` connector is a PS2 serial
interface between a receiver/controller and the motor shield; it is not the
wireless link used by the joystick.

A wireless PS2 joystick normally communicates with its matching radio
receiver. ESP32 Wi-Fi/Bluetooth cannot directly replace that proprietary
radio link. The ESP32 could emulate a PS2 controller on the serial interface,
but the motor shield model and its bus direction/timing must be known first.
No motor commands or PS2 emulation are implemented yet.

Before wiring, confirm the board's connector pinout and signal directions.
The reported 3.3 V level is suitable for ESP32 GPIO only if all bus signals
are confirmed at that level and share a common ground.

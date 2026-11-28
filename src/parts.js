// Per-component notes shown in the 3D lab. Order matches `components` in data.js.
// `role` = what the part does in this build, `spec` = the short technical line.

export const partNotes = {
  'vigil-system': [
    { role: 'The brain of the system. Reads the motion and pulse sensors, parses GPS and decides when to raise an alert through the GSM module.', spec: 'ESP32 · Wi-Fi + BLE · 3.3 V logic' },
    { role: 'Accelerometer and gyroscope in one chip. A sudden spike in acceleration signals an accident; movement while parked signals tampering or theft.', spec: '6-axis motion sensor · I²C' },
    { role: 'Optical heart-rate and blood-oxygen sensor used for driver health monitoring.', spec: 'Pulse oximeter · I²C' },
    { role: 'Supplies the vehicle’s latitude and longitude so an alert can say where the vehicle is.', spec: 'Serial NMEA output' },
    { role: 'Cellular modem that sends the emergency alert with the vehicle’s location.', spec: 'Serial AT commands · GSM' },
    { role: 'Local readout of the system state — armed, alert, message sent.', spec: 'Character LCD' },
  ],
  'esp32-home-automation': [
    { role: 'Central controller. Stays connected to Blynk over Wi-Fi and drives the relay inputs from its GPIO pins.', spec: 'ESP32 · Wi-Fi · GPIO' },
    { role: 'Switches the appliances — one relay channel per load.', spec: '4 relay channels · screw terminals' },
    { role: 'The remote control. Each on-screen switch maps to one relay channel.', spec: 'Blynk app on a phone' },
    { role: 'Relays every tap from the phone to the ESP32, which is what makes control possible from outside the home network.', spec: 'Blynk IoT cloud' },
    { role: 'The things being switched: lights, fans and sockets.', spec: 'Mains appliances' },
  ],
  'ai-voice-assistant': [
    { role: 'Runs the assistant firmware: captures audio, keeps the Wi-Fi link to the AI service and drives the speaker and display.', spec: 'ESP32-S3 · Wi-Fi' },
    { role: 'Captures the user’s speech.', spec: 'Voice input' },
    { role: 'Plays the assistant’s spoken reply.', spec: 'Voice output' },
    { role: 'Shows what the assistant is doing — listening, thinking or speaking.', spec: 'Status & text output' },
    { role: 'Where speech is understood and the reply is generated; the ESP32-S3 streams audio to it and plays back the answer.', spec: 'Reached over Wi-Fi' },
  ],
  'wall-climbing-robot': [
    { role: 'The suction mechanism. A brushless motor spins the fan fast enough to hold the car against a vertical surface.', spec: 'BLDC motor + fan' },
    { role: 'Drive the wheels so the car can move across the wall while the suction holds it there.', spec: 'DC motors + wheels' },
    { role: 'Supplies the DC motors with the current they need, in both directions, from the controller’s signals.', spec: 'DC motor driver' },
    { role: 'Coordinates the suction fan and the drive motors.', spec: 'Microcontroller board' },
    { role: 'Powers the suction fan, drive motors and electronics.', spec: 'On-board battery' },
  ],
  'esp32-wled-display': [
    { role: 'Runs the effects engine: samples audio, computes the FFT and clocks colour data out to the LEDs while serving the Wi-Fi control page.', spec: 'RMT timing engine · WebSockets' },
    { role: 'The display itself — individually addressable RGB pixels arranged as a 30 × 10 matrix.', spec: '300 LEDs · single-wire data · 5 V' },
    { role: 'Raises the ESP32’s 3.3 V data signal to a clean 5 V so the first LED reads it reliably over a long run.', spec: 'Quad buffer · 3.3 V → 5 V' },
    { role: 'Digital MEMS microphone. Feeds audio samples straight to the ESP32 for the 64-band FFT that drives the visuals.', spec: 'I2S digital audio' },
    { role: 'Power for the whole matrix. Sized for full-brightness current and distributed with injection points to avoid voltage drop.', spec: '5 V · 10 A switching supply' },
    { role: 'Bulk capacitance on the 5 V bus. Absorbs the current surges when many pixels change at once.', spec: 'Electrolytic decoupling' },
  ],
  'self-brooming-robot-car': [
    { role: 'Main controller. Reads the distance and edge sensors, runs the navigation routine and commands the drive and broom motors.', spec: 'ATmega2560 · 54 digital I/O' },
    { role: 'Motor driver. Turns the Arduino’s low-current PWM signals into the current the gear motors need, in both directions.', spec: 'Dual H-bridge · PWM speed control' },
    { role: 'The robot’s eyes. An ultrasonic ranger sweeps left and right on a servo to find a clear path around walls and furniture.', spec: 'Echo timing · servo PWM sweep' },
    { role: 'Downward-facing reflectance sensors at the front edge. A lost reflection means a drop, so the robot stops before driving off.', spec: 'IR reflectance · analog sensing' },
    { role: 'Four geared DC motors, one per wheel, give the chassis its drive and skid-steer turning.', spec: '4 × DC gear motor + wheel' },
    { role: 'Li-ion pack powering the motors and logic. Motor and control rails are kept separate to stop electrical noise resetting the Arduino.', spec: 'Li-ion cells · ~45 min runtime' },
  ],
  'smart-rfid-parking-system': [
    { role: 'Reads the vehicle’s tag. The 13.56 MHz antenna energises the card and returns its UID to the microcontroller.', spec: 'SPI · 13.56 MHz' },
    { role: 'Checks the UID against the approved list in EEPROM, tracks free slots and sequences the gate.', spec: 'ATmega328P · EEPROM lookup' },
    { role: 'Lifts and lowers the barrier arm once a tag is authorised and a slot is free.', spec: 'High-torque servo · PWM' },
    { role: 'A beam across the lane confirms the vehicle has cleared the gate — the basis of the anti-tailgating check.', spec: 'IR emitter + receiver pair' },
    { role: 'Shows slot count and authorisation state to the driver and the operator.', spec: '20×4 character LCD · I2C' },
    { role: 'Immediate feedback: green and a short beep for access granted, red for denied.', spec: 'Piezo buzzer · red / green LEDs' },
  ],
  'bluetooth-controlled-car': [
    { role: 'Decodes each command byte from the phone into a direction and a PWM duty cycle for the motors.', spec: 'ATmega328P · UART 9600 baud' },
    { role: 'Wireless serial link. Appears to the phone as a Bluetooth serial port and passes bytes straight to the Arduino.', spec: 'SPP Bluetooth · ~15 m range' },
    { role: 'Dual H-bridge driving the left and right motor pairs, with ramped PWM for smooth starts.', spec: 'Dual H-bridge · PWM' },
    { role: 'Four TT gear motors in a differential layout — turning is done by driving the two sides at different speeds.', spec: '4 × TT motor + wheel' },
    { role: 'Battery pack feeding the motors, with a regulated 5 V stage for the logic.', spec: 'Dual cell · regulated 5 V rail' },
    { role: 'The remote. On-screen direction and speed buttons send single-byte commands over Bluetooth.', spec: 'Android · Bluetooth serial' },
  ],
};

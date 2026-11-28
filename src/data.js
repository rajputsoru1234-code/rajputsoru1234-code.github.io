// All portfolio content lives here — edit this file to update the site.

export const profile = {
  name: 'Sourav Kumar',
  email: 'rajputsoru1234@gmail.com',
  linkedin: 'https://www.linkedin.com/in/sourav-kumar-3a9108353/',
  github: 'https://github.com/rajputsoru1234-code',
  resume: '/Sourav-Kumar-Resume.pdf',
};

export const filters = [
  'All Projects',
  'Embedded Systems',
  'IoT & Automation',
  'Robotics & Mechatronics',
];

export const projects = [
  {
    id: 'vigil-system',
    title: 'VIGIL',
    subtitle: 'Smart Vehicle Safety System',
    badge: 'Flagship project',
    category: 'Embedded Systems',
    image: '/projects/vigil.jpg',
    size: [532, 503],
    alt: 'VIGIL vehicle safety system with ESP32, GPS and GSM modules, live location tracking and emergency alerts',
    description:
      'VIGIL is an ESP32-based vehicle safety system that watches both the vehicle and the person driving it. An MPU6050 motion sensor picks up the sudden jolt of an accident or the movement of a parked vehicle being tampered with, while a MAX30102 sensor monitors the driver’s pulse and blood-oxygen level. A GPS module supplies the vehicle’s position and a GSM module sends it out as an emergency alert. Together they cover four jobs in one compact platform: accident detection, health monitoring, theft detection and emergency alerts with live location.',
    components: ['ESP32 MCU', 'MPU6050 IMU', 'MAX30102 Pulse Sensor', 'GPS Module', 'GSM Module', 'Status Display'],
    working:
      'The ESP32 reads motion from the MPU6050 and vitals from the MAX30102 over I²C. An impact, abnormal vitals or unexpected movement of the parked vehicle triggers a local alert, and the GPS position is sent out through the GSM module.',
    contribution:
      'Developed the system around the ESP32: integrated the GPS, GSM, MAX30102 and MPU6050 modules and built the accident, health, theft and emergency-alert logic.',
    result: 'One ESP32 platform covering accident detection, health monitoring, theft detection and location-aware emergency alerts.',
    github: 'https://github.com/rajputsoru1234-code',
    video: '',
    protocols: ['UART', 'I²C', 'GPS / GSM'],
  },
  {
    id: 'ai-voice-assistant',
    title: 'AI Voice Assistant',
    subtitle: 'ESP32-S3 · XiaoZhi',
    badge: 'AI on the edge',
    category: 'Embedded Systems',
    image: '/projects/voice-assistant.jpg',
    size: [900, 850],
    alt: '3D render of the ESP32-S3 voice assistant with microphone, speaker and display',
    description:
      'An AI-powered voice assistant built on the ESP32-S3 using the XiaoZhi project. A microphone captures speech, the ESP32-S3 handles the audio and the network link, and the reply is played back through a speaker while a display shows what the assistant is doing — giving real-time voice interaction and intelligent responses from a small embedded device.',
    components: ['ESP32-S3 Board', 'Microphone', 'Speaker', 'Display', 'AI Cloud Service'],
    working:
      'Speech is captured by the microphone and streamed by the ESP32-S3 over Wi-Fi to the AI service. The response comes back as audio for the speaker, and the display tracks each state: listening, thinking, speaking.',
    contribution:
      'Developed the assistant on the ESP32-S3: brought up the microphone, speaker and display and got real-time voice interaction working end to end.',
    result: 'Real-time voice conversation with intelligent responses on an ESP32-S3.',
    github: 'https://github.com/rajputsoru1234-code',
    video: '',
    protocols: ['Wi-Fi', 'Digital audio', 'ESP32-S3'],
  },
  {
    id: 'wall-climbing-robot',
    title: 'Wall-Climbing Robot Car',
    subtitle: 'BLDC suction drive for vertical surfaces',
    badge: 'Robotics & Mechatronics',
    category: 'Robotics & Mechatronics',
    image: '/projects/wall-climber.jpg',
    size: [900, 850],
    alt: '3D render of the wall-climbing robot car holding onto a vertical wall',
    description:
      'A robotic vehicle designed to drive on vertical surfaces. A BLDC-powered suction mechanism in the middle of the chassis pulls the car against the wall, and DC motors with motor drivers move it across the surface while it holds on.',
    components: ['BLDC Suction Fan', 'DC Drive Motors', 'Motor Driver', 'Controller Board', 'Battery Pack'],
    working:
      'The BLDC fan draws air out from under the chassis, creating the low pressure that presses the car to the wall. With the car held in place, the motor driver powers the DC motors to drive and steer it.',
    contribution:
      'Designed the vehicle: integrated the BLDC suction mechanism with the DC motors and motor drivers for movement on a vertical surface.',
    result: 'A car that holds onto a wall with suction and drives across it.',
    github: 'https://github.com/rajputsoru1234-code',
    video: '',
    protocols: ['PWM motor control', 'BLDC drive'],
  },
  {
    id: 'esp32-home-automation',
    title: 'ESP32 Home Automation',
    subtitle: 'Remote appliance control with Blynk',
    badge: 'IoT & Cloud',
    category: 'IoT & Automation',
    image: '/projects/home-automation.jpg',
    size: [504, 503],
    alt: 'ESP32 home automation prototype with relay board and mobile control interface',
    description:
      'An IoT-based home automation system built on the ESP32. Relay modules switch household appliances — lights, fans and sockets — and the Blynk app turns a phone into the remote control, so each appliance can be switched wirelessly from anywhere with an internet connection.',
    components: ['ESP32 Board', '4-Channel Relay Module', 'Blynk Mobile App', 'Blynk Cloud', 'Appliance Loads'],
    working:
      'A tap in the Blynk app travels through the Blynk cloud to the ESP32 over Wi-Fi. The ESP32 drives the matching relay channel, which switches the appliance on or off.',
    contribution:
      'Developed the system with ESP32, Blynk and relay modules for remote appliance switching and wireless control.',
    result: 'Lights, fans and sockets switched remotely from a phone.',
    github: 'https://github.com/rajputsoru1234-code',
    video: '',
    protocols: ['Wi-Fi', 'Blynk IoT', 'GPIO'],
  },
  {
    id: 'smart-rfid-parking-system',
    title: 'Smart RFID Parking',
    subtitle: 'Authenticated entry & capacity tracking',
    badge: 'Access control',
    category: 'Embedded Systems',
    image: '/projects/rfid-parking.jpg',
    size: [504, 510],
    alt: 'Smart RFID parking system with barrier gate, vehicle, and access indicator',
    description:
      'The Smart RFID Parking System models a secure entry and exit lane for places where access should be quick, visible, and controlled. An RC522 reader identifies a vehicle tag, the microcontroller checks its UID against an approved list, and a servo operates the barrier when space is available. IR beams confirm movement through the gate, while the display and indicator lights communicate slot count and authorization state. I wrote the SPI communication flow, added anti-tailgating checks, and organized the wiring so the reader, servo, sensors, and display could be tested as independent modules. The project connects a small embedded controller to a familiar real-world workflow: authentication, capacity tracking, physical actuation, and clear feedback for both the driver and the operator.',
    components: ['RC522 RFID Reader', 'Arduino MCU', 'MG996R Servo', 'IR Beam Sensors', '20x4 I2C Display', 'Buzzer + LEDs'],
    working:
      'Authorized UIDs are checked against EEPROM. When a slot is free, the system updates the count, lifts the barrier, and confirms clearance through an exit beam.',
    contribution:
      'Wrote resilient SPI firmware for rapid tag scans, built anti-tailgating logic, and designed a modular wire harness.',
    result: 'Authentication and gate actuation in 400ms; no unauthorized entry during the department showcase.',
    github: 'https://github.com/rajputsoru1234-code',
    video: '',
    protocols: ['SPI', 'I2C', 'Servo PWM'],
  },
  {
    id: 'esp32-wled-display',
    title: 'ESP32 WLED Display',
    subtitle: 'Audio-reactive addressable LED matrix',
    badge: 'High-speed protocol',
    category: 'Embedded Systems',
    image: '/projects/wled-display.jpg',
    size: [480, 503],
    alt: 'ESP32 WLED display showing bright addressable LED patterns',
    description:
      'The ESP32 WLED Display is an addressable LED matrix built to make data and sound feel physical. It combines an ESP32 controller, a WS2812B LED array, an I2S microphone, level shifting, and a carefully distributed 5V supply. Audio is sampled digitally and passed through an FFT pipeline so frequency energy can drive color, brightness, and motion across the display. I designed the signal and power approach around the realities of a long LED run: clean logic levels, injection points, filtering, and timing that will not collapse under a large pixel count. The result is a vivid, responsive display that can show custom text and effects over Wi-Fi while reacting to music with smooth animation, fast response, and consistent illumination.',
    components: ['ESP32 DevKit V1', 'WS2812B LED Strip', '74AHCT125 Level Shifter', 'INMP441 I2S Mic', '5V 10A Supply', 'Filter Capacitors'],
    working:
      'A 64-band FFT maps live audio dynamics to color palettes, then the RMT timing engine drives 300+ LEDs with deterministic pulses.',
    contribution:
      'Engineered the level shifter and power bus, preventing voltage drop across five meters while tuning reactive frequency bins.',
    result: '60 FPS animation with under 15ms acoustic response latency and even illumination.',
    github: 'https://github.com/rajputsoru1234-code',
    video: '',
    protocols: ['I2S Audio', 'DMA / RMT', 'WebSockets'],
  },
  {
    id: 'self-brooming-robot-car',
    title: 'Self-Brooming Robot Car',
    subtitle: 'Autonomous floor-cleaning rover',
    badge: 'Robotics & Mechatronics',
    category: 'Robotics & Mechatronics',
    image: '/projects/brooming-robot.jpg',
    size: [532, 510],
    alt: 'Self-brooming robot car with rotating brush, ultrasonic sensor, and motor chassis',
    description:
      'The Self-Brooming Robot Car combines mobile robotics with a useful household task: moving across a floor while collecting dust through a motorized brush assembly. An Arduino handles motor control, ultrasonic distance sensing, servo scanning, infrared edge detection, and the cleaning motor. The robot changes direction when it sees a wall or furniture, and its downward-facing sensors help prevent it from driving off an edge. I built the physical chassis, separated noisy motor power from the control rail, and tuned the navigation behavior so the vehicle could make decisions without stalling. The final prototype is a hands-on exercise in mechanics, sensing, power management, and control logic, showing how a simple robot can become more autonomous when every subsystem is designed together.',
    components: ['Arduino Mega', 'L298N H-Bridge', 'HC-SR04 + SG90', 'TCRT5000 IR', 'DC Gear Motors', '18650 Battery Pack'],
    working:
      'A scanning ultrasonic sensor maps corridors while IR cliff sensors protect edges. The broom rollers run as the navigation routine steers around obstacles.',
    contribution:
      'Built the acrylic and 3D-printed chassis, isolated motor power rails, and calibrated PID obstacle-avoidance routines.',
    result: 'Covered a 150 sq.ft room without collision stalls; 45-minute runtime on one charge.',
    github: 'https://github.com/rajputsoru1234-code',
    video: '',
    protocols: ['PWM Motor Control', 'Echo Timing', 'Analog Sensing'],
  },
  {
    id: 'bluetooth-controlled-car',
    title: 'Bluetooth Controlled Car',
    subtitle: 'Phone-driven differential rover',
    badge: 'Wireless telemetry',
    category: 'Robotics & Mechatronics',
    image: '/projects/bluetooth-car.jpg',
    size: [480, 510],
    alt: 'Bluetooth controlled car with Arduino, HC-05 module, motor driver, and phone controller',
    description:
      'The Bluetooth Controlled Car is a compact platform for learning how wireless commands become smooth physical motion. An Arduino receives direction and speed packets from a phone through an HC-05 Bluetooth module, decodes the command, and drives a differential wheel layout through an L298N motor driver. Forward, reverse, turning, and stop actions are mapped to predictable motor states, while PWM ramps make starts feel controlled rather than abrupt. I focused on clearing stale serial data, shaping acceleration, and keeping the regulated supply stable when both motors change load. The project is intentionally approachable, but it exposes the important engineering layers behind a remote robot: protocol timing, command parsing, power delivery, actuation, and a feedback loop between a human operator and a moving machine.',
    components: ['ATmega328P Arduino', 'HC-05 Bluetooth', 'L298N Driver', 'TT Gear Motors', 'Dual Battery', 'Android App'],
    working:
      'Eight-bit command packets arrive over UART, decode into direction vectors and PWM duty cycles, and smoothly drive the differential motors.',
    contribution:
      'Cleared the serial buffer to remove command lag, tuned PWM acceleration ramps, and designed the regulated 5V stage.',
    result: '15m line-of-sight range with under 30ms latency and smooth low-carpet maneuverability.',
    github: 'https://github.com/rajputsoru1234-code',
    video: '',
    protocols: ['UART 9600', 'PWM', 'SPP Bluetooth'],
  },
];

export const skills = [
  {
    group: 'Microcontrollers',
    layer: 'Core silicon',
    items: ['Arduino UNO / Nano', 'ESP32 · S3 · C3', 'ESP8266', 'Raspberry Pi', 'Embedded C / C++', 'Python basics'],
  },
  {
    group: 'PCB & hardware build',
    layer: 'Board layer',
    items: ['EasyEDA', 'KiCad', 'Schematic & PCB layout', 'ERC / DRC', 'Gerber files', 'Soldering', 'Hardware troubleshooting'],
  },
  {
    group: 'Wireless & bus protocols',
    layer: 'Signal layer',
    items: ['UART / I²C / SPI', 'Wi-Fi', 'Bluetooth', 'ESP-NOW', 'MQTT', 'GPS / GSM', 'RFID'],
  },
  {
    group: 'Networking',
    layer: 'Network layer',
    items: ['TCP/IP', 'OSI model', 'DNS', 'DHCP', 'IP addressing', 'Routing & switching'],
  },
];

export const training = [
  {
    type: 'Degree · 2023 – present',
    title: 'B.Tech Electronics & Communication',
    institution: 'Guru Nanak Dev Engineering College · GNDEC Ludhiana',
    copy: 'Final-year ECE student with practical work in embedded systems, IoT, PCB design and electronics hardware, plus electrical, welding and fitting workshops.',
  },
  {
    type: 'Industrial training',
    title: 'PCB Design & Soldering',
    institution: 'T&D Electronic Systems · Ludhiana',
    copy: 'One-month industrial training covering PCB design, soldering, circuit assembly, PCB inspection and hardware troubleshooting.',
  },
  {
    type: 'Online certification',
    title: 'PCB Designing',
    institution: 'Udemy',
    copy: 'Schematic creation, component selection, PCB layout, routing, design-rule checking (DRC) and PCB manufacturing fundamentals.',
  },
  {
    type: 'Technical bootcamp',
    title: 'UAV Development Bootcamp',
    institution: 'NIT Jalandhar',
    copy: 'Practical exposure to drone assembly, ESC calibration, flight-control concepts and aerial vehicle applications.',
  },
  {
    type: 'Certification · 2023',
    title: 'C / C++ Programming',
    institution: 'Ntech · Ludhiana',
    copy: 'Programming fundamentals that underpin the embedded C/C++ firmware in these builds.',
  },
];

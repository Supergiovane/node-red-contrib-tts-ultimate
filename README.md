<p align="center">
  <img src="img/logo-supervibe.png" alt="TTS Ultimate - Max Supervibe" width="380">
</p>

## Text-to-speech for Node-RED with Sonos, Google Cast, DLNA/UPnP, AirPlay 2/HomePod and file-only output.

TTS Ultimate transforms text into speech audio from Node-RED. It can play announcements directly on **Sonos** speakers, **Google Cast** devices (Chromecast / Google Nest), generic **DLNA/UPnP** renderers such as smart TVs and AV receivers, and on **AirPlay 2 HomePods**.
It can also work **without player**: generate an audio file, cache it, and pass it to other nodes, web pages, Bluetooth workflows or third-party services. With the OwnFile node, you can upload and play your own audio messages and keep selected flows working completely offline.

<br/>
<br/>
<br/>

<p align="center">
  <a href="https://npmjs.org/package/node-red-contrib-tts-ultimate"><img src="https://img.shields.io/npm/v/node-red-contrib-tts-ultimate.svg" alt="NPM version"></a>
  <a href="https://npmjs.org/package/node-red-contrib-tts-ultimate"><img src="https://img.shields.io/npm/dm/node-red-contrib-tts-ultimate.svg" alt="NPM downloads per month"></a>
  <a href="https://npmjs.org/package/node-red-contrib-tts-ultimate"><img src="https://img.shields.io/npm/dt/node-red-contrib-tts-ultimate.svg" alt="NPM downloads total"></a>
  <a href="https://github.com/Supergiovane/node-red-contrib-tts-ultimate/blob/master/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <a href="https://standardjs.com"><img src="https://img.shields.io/badge/code_style-standard-brightgreen.svg" alt="JavaScript Standard Style"></a>
  <a href="https://www.paypal.me/techtoday"><img src="https://img.shields.io/badge/Donate-PayPal-blue.svg?style=flat-square" alt="Donate via PayPal"></a>
  <a href="https://www.facebook.com/supergiovaneDev"><img src="https://img.shields.io/badge/Visit%20me-Facebook-blue" alt="Visit me on Facebook"></a>
  <a href="https://www.maxsupervibe.com"><img src="https://img.shields.io/badge/Website-maxsupervibe.com-0d4c70" alt="Website maxsupervibe.com"></a>
</p>

<p align="center">
  <img src="img/readmemain.png" alt="TTS Ultimate for Node-RED — Max Supervibe" width="70%">
</p>

<p align="center">
  <a href="#description">Description</a> ·
  <a href="#supported-tts-engines">TTS engines</a> ·
  <a href="#supported-players">Players</a> ·
  <a href="#features">Features</a> ·
  <a href="#tts-service-node">Configuration</a> ·
  <a href="#ownfile-node-configuration">OwnFile</a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/Supergiovane/node-red-contrib-tts-ultimate/master/img/main.png" width="82%" alt="TTS Ultimate Node-RED flow">
</p>

<details><summary><strong>VIEW SAMPLE FLOW CODE</strong></summary>

> Adjust the nodes according to your setup

```js
[
  {
    id: "569773ae.930abc",
    type: "inject",
    z: "344c547c.b230c4",
    name: "",
    topic: "",
    payload: "true",
    payloadType: "bool",
    repeat: "",
    crontab: "",
    once: false,
    onceDelay: 0.1,
    x: 230,
    y: 300,
    wires: [["e066ce90.46f758"]],
  },
  {
    id: "e066ce90.46f758",
    type: "function",
    z: "344c547c.b230c4",
    name: "Via function",
    func: '// The simplest way\nmsg.payload="Benvenuti,Wilkommen,Wellcome!";\nreturn msg;\n',
    outputs: 1,
    noerr: 0,
    x: 370,
    y: 300,
    wires: [["3d9635bc.53c14a"]],
  },
  {
    id: "c272b47c.41e238",
    type: "inject",
    z: "344c547c.b230c4",
    name: "",
    topic: "",
    payload: "true",
    payloadType: "bool",
    repeat: "",
    crontab: "",
    once: false,
    onceDelay: 0.1,
    x: 230,
    y: 340,
    wires: [["2fcffdb7.1c76ea"]],
  },
  {
    id: "2fcffdb7.1c76ea",
    type: "function",
    z: "344c547c.b230c4",
    name: "Set volume",
    func: '// Set the Volume\nmsg.volume="60"; // If not set, will take the volume from setting page\nmsg.payload="Benvenuti,Wilkommen,Wellcome!";\nreturn msg;\n\n',
    outputs: 1,
    noerr: 0,
    x: 370,
    y: 340,
    wires: [["3d9635bc.53c14a"]],
  },
  {
    id: "2bd6fd7f.9b9ae2",
    type: "inject",
    z: "344c547c.b230c4",
    name: "",
    topic: "",
    payload: "true",
    payloadType: "bool",
    repeat: "",
    crontab: "",
    once: false,
    onceDelay: 0.1,
    x: 230,
    y: 380,
    wires: [["aa3b6e42.669fc"]],
  },
  {
    id: "aa3b6e42.669fc",
    type: "function",
    z: "344c547c.b230c4",
    name: "Array of messages",
    func: '// Create an array of messages\nvar aMessages=[];\n// Add random messages\naMessages.push({volume:"50",payload:"Benvenuti."});\n// Wheater in Italy\naMessages.push({volume:"40",payload:"http://media.ilmeteo.it/audio/2020-12-23.mp3"});\n// Add random messages\naMessages.push({volume:"30",payload:"Cambia la tua voce nei settaggi."});\nreturn [aMessages];\n',
    outputs: 1,
    noerr: 0,
    x: 390,
    y: 380,
    wires: [["3d9635bc.53c14a"]],
  },
  {
    id: "3e0d9b5c.fe01b4",
    type: "inject",
    z: "344c547c.b230c4",
    name: "Hello World",
    topic: "",
    payload: "Ciao Mondo! Come stai?",
    payloadType: "str",
    repeat: "",
    crontab: "",
    once: false,
    onceDelay: 0.1,
    x: 250,
    y: 260,
    wires: [["3d9635bc.53c14a"]],
  },
  {
    id: "42e6fab4.e8d154",
    type: "comment",
    z: "344c547c.b230c4",
    name: "Play text on Sonos. Single player or Group of players",
    info: "",
    x: 360,
    y: 220,
    wires: [],
  },
  {
    id: "3d9635bc.53c14a",
    type: "ttsultimate",
    z: "344c547c.b230c4",
    name: "",
    voice: "Brian",
    ssml: false,
    sonosipaddress: "192.168.1.109",
    sonosvolume: "30",
    sonoshailing: "Hailing_Hailing.mp3",
    config: "557d8082.eb5a8",
    property: "payload",
    propertyType: {},
    rules: [],
    x: 610,
    y: 260,
    wires: [[]],
  },
  {
    id: "557d8082.eb5a8",
    type: "ttsultimate-config",
    z: "",
    name: "googletranslate",
    noderedipaddress: "192.168.1.219",
    noderedport: "1980",
    purgediratrestart: "leave",
    ttsservice: "googletranslate",
  },
];
```

</details>

## 📘 Documentation

The full documentation is on **[maxsupervibe.com](https://www.maxsupervibe.com/docs/tts-ultimate/)**, together with the help of every other Max Supervibe node.

<p align="left" style="font-size:2.25rem;font-weight:700;line-height:1.9;">
  <a href="https://www.maxsupervibe.com/docs/tts-ultimate/">📘 Go to the documentation</a>
</p>

Release notes: [CHANGELOG.md](CHANGELOG.md)

[license-image]: https://img.shields.io/badge/license-MIT-blue.svg
[license-url]: https://github.com/Supergiovane/node-red-contrib-tts-ultimate/blob/master/LICENSE
[npm-url]: https://npmjs.org/package/node-red-contrib-tts-ultimate
[npm-version-image]: https://img.shields.io/npm/v/node-red-contrib-tts-ultimate.svg
[npm-downloads-month-image]: https://img.shields.io/npm/dm/node-red-contrib-tts-ultimate.svg
[npm-downloads-total-image]: https://img.shields.io/npm/dt/node-red-contrib-tts-ultimate.svg
[facebook-image]: https://img.shields.io/badge/Visit%20me-Facebook-blue
[facebook-url]: https://www.facebook.com/supergiovaneDev

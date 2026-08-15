# Cadê?

Android application for device discovery and Wi-Fi network diagnostics, built with React Native and Expo.

**Languages / Idiomas:** [English](#table-of-contents) · [Português](#sumário)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Limitations](#limitations)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Status](#status)
- [License](#license)

**Platform:** Android. iOS is not supported (see [Limitations](#limitations)).

## Overview

Cadê? ("Where is it?" in Portuguese) was created to quickly and reliably answer everyday questions about a home or small-office network: which devices are connected? which is the best channel for the router? where is the best signal coverage? and is the internet delivering the contracted speed?

The app prioritizes honesty: when Android does not allow a piece of information to be obtained (for example, the MAC address of third-party devices), the data is shown as unavailable, with the reason, instead of being omitted or estimated.

## Features

### 1. Device discovery

**Description.** Scans the local network and lists connected devices, with IP address, status, relevant open ports, and hostname when available. Automatically identifies the user's own device and the router.

**How it works.** Obtains the local IP, assumes a `/24` subnet, and sweeps the 254 addresses combining three techniques in parallel:
- TCP probing on common ports (detects presence and services);
- Parallel ICMP sweep via a custom native module (finds devices with no open ports);
- mDNS/Bonjour discovery (obtains names of devices that advertise themselves).

**Use cases.**
- Identify who is using the Wi-Fi network and detect unknown devices.
- Inventory the devices at home or in the office.
- Find the IP of a device (printer, camera, NAS, server) in order to access it.
- Check a device's open ports as a basic notion of exposure.

### 2. Device naming

**Description.** Allows assigning a custom name to each device (for example, "Living Room PC"), stored locally and kept across sessions.

**Use cases.**
- Turn a list of anonymous IPs into a recognizable one.
- Quickly identify devices in subsequent scans, even without a hostname.

### 3. Wi-Fi analyzer

**Description.** Lists surrounding Wi-Fi networks with SSID, signal strength (RSSI), channel, band (2.4 / 5 / 6 GHz), and security type (WPA2/WPA3/Open). Flags the connected network and the presence of hidden networks.

**Use cases.**
- Choose the best channel for the router, avoiding interference and congestion.
- Compare signal strength of multiple networks at the same spot.
- Diagnose Wi-Fi problems in specific rooms.
- Check the security of nearby networks.

### 4. Signal sonar (RSSI)

**Description.** When a network is selected, shows a live signal meter with a visual indicator and haptic feedback (vibration) that intensifies as the signal increases.

**Use cases.**
- Physically locate a router or repeater by signal variation.
- Determine the best place to install a repeater.
- Map low-coverage spots in the environment.

> Applies to networks and access points. To locate a client device (for example, a laptop), enable its hotspot, turning it into a network detectable by the sonar.

### 5. Live ping radar

**Description.** Monitors a network device in real time, showing status (online/offline) and latency (ICMP) with an animated indicator and haptic feedback on each response.

**Use cases.**
- Confirm whether a device is on and responding right now.
- Track the stability and latency of a device.
- Diagnose intermittent drops.

### 6. Connection tests

**Description.** Measures the internet connection — download, upload, ping, jitter, and packet loss — presented on an animated speedometer.

**How it works.** Latency, jitter, and loss are measured by ICMP against Google DNS (`8.8.8.8`); speed uses Cloudflare's public test servers. No personal data is transmitted, only test bytes.

**Use cases.**
- Verify whether the contracted speed is being delivered.
- Diagnose connection slowness.
- Measure latency and jitter, relevant for gaming and video calls.
- Document issues to report to the provider.

## Limitations

The app respects and communicates the operating system's restrictions:

- **Third-party MAC address and vendor:** restricted on Android 10 or later; shown as unavailable.
- **Hostname:** available only for devices that advertise via mDNS. Networks that block multicast prevent this discovery.
- **Hidden SSID:** the app detects the network's existence, but the name cannot be revealed (hardware limitation).
- **Latency:** measured by ICMP and TCP, since traditional ping requires privileges unavailable to ordinary apps.
- **iOS:** not supported, as the required APIs are not exposed by Apple.

## Tech Stack

- React Native 0.86 and Expo SDK 57 (managed workflow with Config Plugins / Continuous Native Generation)
- TypeScript (strict mode)
- expo-router (tab and stack navigation)
- Zustand (state management) and AsyncStorage (persistence)
- Custom design system with light and dark theme support
- Third-party native modules: react-native-tcp-socket, react-native-zeroconf, expo-network
- Custom native modules (Kotlin, Expo Modules API):
  - `modules/pingsweep` — parallel ICMP sweep and RTT measurement;
  - `modules/wifiscan` — Wi-Fi network scanning via WifiManager and live connection signal.

Because it relies on native modules, the app is not compatible with Expo Go; a Dev Client (custom build) is required.

## Project Structure

```
app/                      Screens (expo-router)
├── (tabs)/               Main tabs
│   ├── index.tsx         Devices
│   ├── wifi.tsx          Wi-Fi analyzer
│   └── internet.tsx      Connection tests
├── device/[ip].tsx       Device detail and naming
├── sonar.tsx             Signal sonar (RSSI)
└── pingradar.tsx         Live ping radar
src/
├── network/              Discovery engine (subnet, TCP, mDNS, scanner, ping)
├── wifi/                 Wi-Fi analyzer logic
├── nettest/              Connection tests (ping and speed)
├── store/                State and persistence
├── ui/                   Design system (theme and components)
└── utils/
modules/                  Custom native modules (Kotlin)
├── pingsweep/            ICMP sweep and RTT
└── wifiscan/             Wi-Fi network scanning
```

## Getting Started

### Prerequisites

- Node.js 18 or later
- Android Studio (Android SDK and JDK 17)
- A physical Android device (required for network features; the emulator is only for viewing the UI)

### Installation

```bash
npm install
```

The `.npmrc` file already enables `legacy-peer-deps`, avoiding dependency conflicts.

### Running

```bash
# Generates the native project (module autolinking and permissions)
npx expo prebuild --clean -p android

# Builds and installs on the connected device or emulator
npx expo run:android
```

If the device cannot reach the development server (Metro) over the network — for example, due to the computer's firewall — forward the port through adb:

```bash
adb reverse tcp:8081 tcp:8081
```

and open the app pointing to `http://localhost:8081`.

## Status

All planned features have been implemented and validated on a physical device: device discovery, naming, Wi-Fi analyzer, signal sonar, ping radar, and connection tests.

## License

Personal project, developed for learning and portfolio purposes.

---

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Limitações](#limitações)
- [Tecnologias](#tecnologias)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como executar](#como-executar)
- [Status](#status-1)
- [Licença](#licença)

Aplicativo Android para descoberta de dispositivos e diagnóstico de redes Wi-Fi, construído com React Native e Expo.

**Plataforma:** Android. O iOS não é suportado (ver [Limitações](#limitações)).

## Sobre o projeto

O Cadê? nasceu para responder, de forma rápida e confiável, perguntas comuns do dia a dia de uma rede doméstica ou de pequeno escritório: *quais aparelhos estão conectados?*, *qual o melhor canal para o roteador?*, *onde está a melhor cobertura de sinal?* e *a internet está entregando a velocidade contratada?*.

O aplicativo prioriza a honestidade: quando o Android não permite obter uma informação (por exemplo, o endereço MAC de terceiros), o dado é exibido como indisponível, com a explicação do motivo, em vez de ser omitido ou estimado.

## Funcionalidades

### 1. Descoberta de dispositivos

**Descrição.** Escaneia a rede local e lista os aparelhos conectados, com endereço IP, status, portas abertas relevantes e nome (hostname) quando disponível. Identifica automaticamente o próprio aparelho e o roteador.

**Funcionamento.** Obtém o IP local, assume a sub-rede `/24` e varre os 254 endereços combinando três técnicas em paralelo:
- Sondagem TCP em portas comuns (detecta presença e serviços);
- Varredura ICMP paralela via módulo nativo próprio (encontra aparelhos sem portas abertas);
- Descoberta mDNS/Bonjour (obtém nomes de aparelhos que se anunciam).

**Aplicações.**
- Identificar quem está usando a rede Wi-Fi e detectar aparelhos desconhecidos.
- Inventariar os dispositivos de casa ou do escritório.
- Descobrir o IP de um aparelho (impressora, câmera, NAS, servidor) para acessá-lo.
- Conferir portas abertas de um dispositivo como noção básica de exposição.

### 2. Nomeação de dispositivos

**Descrição.** Permite atribuir um nome personalizado a cada aparelho (por exemplo, "PC da sala"), salvo localmente e mantido entre sessões.

**Aplicações.**
- Converter uma lista de IPs anônimos em uma lista reconhecível.
- Identificar dispositivos rapidamente nas varreduras seguintes, mesmo sem hostname.

### 3. Analisador de Wi-Fi

**Descrição.** Lista as redes Wi-Fi ao redor com SSID, força de sinal (RSSI), canal, banda (2,4 / 5 / 6 GHz) e tipo de segurança (WPA2/WPA3/Aberta). Sinaliza a rede conectada e a existência de redes ocultas.

**Aplicações.**
- Escolher o melhor canal para o roteador, evitando interferência e congestionamento.
- Comparar a força de sinal de várias redes em um mesmo ponto.
- Diagnosticar problemas de Wi-Fi em cômodos específicos.
- Verificar a segurança das redes ao alcance.

### 4. Sonar de sinal (RSSI)

**Descrição.** Ao selecionar uma rede, exibe um medidor de sinal ao vivo com indicador visual e retorno tátil (vibração) que se intensifica conforme o sinal aumenta.

**Aplicações.**
- Localizar fisicamente um roteador ou repetidor pela variação do sinal.
- Determinar o melhor local para instalar um repetidor.
- Mapear pontos de baixa cobertura no ambiente.

> Aplica-se a redes e pontos de acesso. Para localizar um aparelho-cliente (por exemplo, um notebook), habilite o ponto de acesso do próprio aparelho, tornando-o uma rede detectável pelo sonar.

### 5. Radar de ping ao vivo

**Descrição.** Monitora um aparelho da rede em tempo real, exibindo status (online/offline) e latência (ICMP) com indicador animado e retorno tátil a cada resposta.

**Aplicações.**
- Confirmar se um aparelho está ligado e respondendo no momento.
- Acompanhar a estabilidade e a latência de um dispositivo.
- Diagnosticar quedas intermitentes.

### 6. Testes de conexão

**Descrição.** Mede a conexão com a internet — download, upload, ping, jitter e perda de pacotes — apresentados em um velocímetro animado.

**Funcionamento.** Latência, jitter e perda são medidos por ICMP contra o Google DNS (`8.8.8.8`); a velocidade utiliza os servidores públicos de teste da Cloudflare. Nenhum dado pessoal é transmitido, apenas bytes de teste.

**Aplicações.**
- Verificar se a velocidade contratada está sendo entregue.
- Diagnosticar lentidão da conexão.
- Medir latência e jitter, relevantes para jogos e chamadas de vídeo.
- Documentar problemas para relatar ao provedor.

## Limitações

O aplicativo respeita e comunica as restrições do sistema operacional:

- **MAC Address e fabricante de terceiros:** restritos no Android 10 ou superior; exibidos como indisponíveis.
- **Nome (hostname):** disponível apenas para aparelhos que se anunciam via mDNS. Redes que bloqueiam multicast impedem essa descoberta.
- **SSID oculto:** o app detecta a existência da rede, mas o nome não pode ser revelado (limitação de hardware).
- **Latência:** medida por ICMP e TCP, pois o ping tradicional exige privilégios indisponíveis a aplicativos comuns.
- **iOS:** não suportado, pois as APIs necessárias não são expostas pela Apple.

## Tecnologias

- React Native 0.86 e Expo SDK 57 (fluxo gerenciado com Config Plugins / Continuous Native Generation)
- TypeScript (modo estrito)
- expo-router (navegação por abas e pilha)
- Zustand (gerência de estado) e AsyncStorage (persistência)
- Design system próprio com suporte a tema claro e escuro
- Módulos nativos de terceiros: react-native-tcp-socket, react-native-zeroconf, expo-network
- Módulos nativos próprios (Kotlin, Expo Modules API):
  - `modules/pingsweep` — varredura ICMP paralela e medição de RTT;
  - `modules/wifiscan` — varredura de redes Wi-Fi via WifiManager e sinal ao vivo da conexão.

Por depender de módulos nativos, o aplicativo não é compatível com o Expo Go; é necessário um Dev Client (build próprio).

## Estrutura do projeto

```
app/                      Telas (expo-router)
├── (tabs)/               Abas principais
│   ├── index.tsx         Dispositivos
│   ├── wifi.tsx          Analisador de Wi-Fi
│   └── internet.tsx      Testes de conexão
├── device/[ip].tsx       Detalhe do dispositivo e nomeação
├── sonar.tsx             Sonar de sinal (RSSI)
└── pingradar.tsx         Radar de ping ao vivo
src/
├── network/              Motor de descoberta (subnet, TCP, mDNS, scanner, ping)
├── wifi/                 Lógica do analisador de Wi-Fi
├── nettest/              Testes de conexão (ping e velocidade)
├── store/                Estado e persistência
├── ui/                   Design system (tema e componentes)
└── utils/
modules/                  Módulos nativos próprios (Kotlin)
├── pingsweep/            Varredura ICMP e RTT
└── wifiscan/             Varredura de redes Wi-Fi
```

## Como executar

### Pré-requisitos

- Node.js 18 ou superior
- Android Studio (Android SDK e JDK 17)
- Um aparelho Android físico (necessário para os recursos de rede; o emulador serve apenas para visualizar a interface)

### Instalação

```bash
npm install
```

O arquivo `.npmrc` já habilita o `legacy-peer-deps`, evitando conflitos de dependências.

### Execução

```bash
# Gera o projeto nativo (autolink dos módulos e permissões)
npx expo prebuild --clean -p android

# Compila e instala no aparelho ou emulador conectado
npx expo run:android
```

Caso o aparelho não encontre o servidor de desenvolvimento (Metro) pela rede — por exemplo, devido ao firewall do computador —, redirecione a porta pelo próprio adb:

```bash
adb reverse tcp:8081 tcp:8081
```

e abra o aplicativo apontando para `http://localhost:8081`.

## Status

Todas as funcionalidades planejadas foram implementadas e validadas em aparelho físico: descoberta de dispositivos, nomeação, analisador de Wi-Fi, sonar de sinal, radar de ping e testes de conexão.

## Licença

Projeto de uso pessoal, desenvolvido para fins de aprendizado e portfólio.

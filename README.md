# 📖 Jour - Your Beautiful, Secure Digital Journal

<div align="center">

![Jour Logo](icon.png)

**A minimalist, encrypted journal app that puts your privacy first**

[![macOS](https://img.shields.io/badge/macOS-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/sourcecodeit/jour)
[![Electron](https://img.shields.io/badge/Electron-191970?style=for-the-badge&logo=Electron&logoColor=white)](https://www.electronjs.org/)
[![AES-256](https://img.shields.io/badge/AES--256-Encrypted-green?style=for-the-badge)](https://en.wikipedia.org/wiki/Advanced_Encryption_Standard)

[⭐ **Star this project**](#) • [📥 Download](#installation) • [🚀 Features](#features) • [🛠️ Setup](#setup)

</div>

---

## ✨ Why Jour?

In a world where your thoughts are precious, **Jour** provides a sanctuary for your daily reflections. Built with privacy, beauty, and simplicity in mind.

### 🔐 **Military-Grade Security**
Your thoughts are encrypted with **AES-256** encryption - the same standard used by governments and banks. Your journal entries are completely private and secure.

### 🎨 **Beautifully Minimal**
Clean, distraction-free interface that adapts to your preferences. Dark mode, zen mode, and customizable font sizes for the perfect writing experience.

### 🤖 **AI-Powered Insights**
Built-in AI assistant that asks thoughtful questions to help you reflect deeper on your experiences. Activate with a simple **⌘+D**.

### ⚡ **Lightning Fast**
Native desktop performance with instant search, auto-save, and seamless navigation between entries.

---

## 🚀 Features

<table>
<tr>
<td width="50%">

### 🔒 **Privacy & Security**
- **AES-256 encryption** for all data
- **Local storage** - your data never leaves your device
- **Password protection** with secure key derivation
- **Custom data directory** - choose where to store your files

### 🎯 **Writing Experience**
- **Distraction-free editor** with beautiful typography
- **Auto-save** - never lose your thoughts
- **Character counter** and writing statistics
- **Zen mode** for focused writing sessions

</td>
<td width="50%">

### 🌙 **Customization**
- **Dark mode** for comfortable night writing
- **Font size control** (⌘+ / ⌘-) from 6px to 60px
- **Responsive design** that adapts to your screen
- **Custom themes** and color schemes

### 🤖 **AI Assistant**
- **Smart prompts** to enhance your journaling
- **Thoughtful questions** to deepen reflection
- **Configurable AI models** (GPT-4, GPT-3.5-turbo)
- **Privacy-focused** - only processes when requested

</td>
</tr>
</table>

---

## 📸 Screenshots

<div align="center">

### Light Mode
![Light Mode](screenshots/light-mode.png)

### Dark Mode with AI Assistant
![Dark Mode](screenshots/dark-mode.png)

### Zen Mode
![Zen Mode](screenshots/zen-mode.png)

</div>

---

## 🎯 Perfect For

- 📝 **Daily journaling** and reflection
- 🧠 **Thought organization** and mental clarity
- 📚 **Creative writing** and idea capture
- 🎯 **Goal tracking** and personal growth
- 🔒 **Private note-taking** with security
- 🌱 **Mindfulness practice** and self-discovery

---

## 🚀 Installation

### Option 1: Download Release (Recommended)
1. Go to [Releases](https://github.com/sourcecodeit/jour/releases)
2. Download the latest `.dmg` file for macOS
3. Drag Jour to your Applications folder
4. Launch and start journaling! 🎉

### Option 2: Build from Source
```bash
# Clone the repository
git clone https://github.com/sourcecodeit/jour.git
cd jour

# Install dependencies
npm install

# Run in development mode
npm run dev

# Or build for production
npm run make
```

---

## ⚙️ Setup

### 1. First Launch
- Set your master password (used for encryption)
- Choose where to store your journal files
- Start writing your first entry!

### 2. AI Assistant (Optional)
1. Copy `config.example.json` to `config.json`
2. Add your OpenAI API key:
```json
{
  "openai": {
    "apiKey": "your-openai-api-key-here",
    "model": "gpt-4",
    "maxTokens": 150
  }
}
```
3. Customize the AI prompts to match your journaling style

### 3. Icon Generation
Need to update the app icon? We've got you covered:
```bash
# Place your new icon as icon.png
./generate-icon.sh
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘+D` | Ask AI Assistant |
| `⌘++` | Increase font size |
| `⌘+-` | Decrease font size |
| `⌘+N` | New entry |
| `⌘+S` | Save (auto-save enabled) |

---

## 🛡️ Security Features

- **🔐 AES-256-GCM Encryption**: Military-grade encryption for all your data
- **🔑 PBKDF2 Key Derivation**: Secure password-based key generation with 100,000 iterations
- **🏠 Local Storage**: Your data never leaves your device
- **🔒 Memory Protection**: Encryption keys are cleared from memory when not in use
- **📁 Custom Storage**: Choose your own secure location for journal files

---

## 🎨 Customization

### Themes
- **Light Mode**: Clean, minimal design for daytime writing
- **Dark Mode**: Easy on the eyes for night journaling
- **Zen Mode**: Distraction-free, full-screen writing experience

### Typography
- **Font Size Control**: From 6px to 60px with ⌘+/⌘-
- **Responsive Line Height**: Automatically adjusts for optimal readability
- **Beautiful Typography**: Georgia serif font for a classic writing feel

### AI Prompts
Customize the AI assistant's behavior by editing the prompts in `config.json`:
```json
{
  "openai": {
    "systemPrompt": "You are a gentle, thoughtful assistant...",
    "userPrompt": "I'm writing in my journal: {text}\n\nWhat would you like to ask me?"
  }
}
```

---

## 🤝 Contributing

We love contributions! Here's how you can help make Jour even better:

1. **🌟 Star this repository** (it really helps!)
2. **🐛 Report bugs** by opening an issue
3. **💡 Suggest features** we should add
4. **🔧 Submit pull requests** with improvements
5. **📖 Improve documentation** and help others

### Development Setup
```bash
git clone https://github.com/sourcecodeit/jour.git
cd jour
npm install
npm run dev
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Electron** - For making cross-platform desktop apps possible
- **OpenAI** - For powering the AI assistant features
- **Phosphor Icons** - For the beautiful, consistent iconography
- **The journaling community** - For inspiring us to build something meaningful

---

<div align="center">

## 🌟 **Love Jour? Give us a star!** 🌟

**Your star helps others discover this project and motivates us to keep improving it.**

[![Star History Chart](https://api.star-history.com/svg?repos=sourcecodeit/jour&type=Date)](https://star-history.com/#sourcecodeit/jour&Date)

---

**Made with ❤️ for writers, thinkers, and dreamers everywhere.**

[⭐ **Star this project**](#) • [🐛 Report Bug](https://github.com/sourcecodeit/jour/issues) • [💡 Request Feature](https://github.com/sourcecodeit/jour/issues)

</div>

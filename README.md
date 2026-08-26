# 📺 Show Time

> A sleek, mobile-first, dark-themed web app for tracking TV shows, anime filler episodes, and watch progress.

**Show Time** is a lightweight, single-page application built to help you track your progress across multi-season shows and anime. Easily distinguish canon episodes from fillers, filter your view, and auto-save your watch history directly in your browser.

---

## ✨ Features

- 🌙 **Native Dark Theme:** Built with a modern obsidian/charcoal palette that automatically adapts to your device's system dark mode.
- 📂 **Collapsible Seasons:** Keeps long episode lists clean and organized. Auto-opens the season containing your next unwatched episode.
- 🚫 **Filler Episode Detection:** Tag filler episodes with a simple prefix (`--`) to highlight them and filter them out on demand.
- ⚡ **Smart Sticky Header:** Header automatically collapses as you scroll down to maximize screen space, and reappears instantly when you scroll up slightly.
- 🔗 **Episode Info Links:** Tapping any episode row opens search results or wiki info for that episode in a new tab.
- 💾 **Local Persistence:** Saves all custom shows, lists, and watch progress locally in your browser's `localStorage`—no login required.

---

## 🚀 Quick Start (GitHub Pages)

To view and use your own hosted instance of Show Time:

1. Enable **GitHub Pages** under your repository **Settings** → **Pages**.
2. Select the `main` branch as your source and click **Save**.
3. Open the provided GitHub Pages URL on your phone (`https://<your-username>.github.io/show-time/`).
4. Select **"Add to Home Screen"** in Safari or Chrome to install it as a progressive web app.

---

## 📝 Episode List Formatting Guide

When creating or reloading a show, paste your episode list into the text box using the simple formatting rules below:

### Formatting Rules

1. **Season / Arc Headers:** Any line without a `#` or `--` prefix is treated as a section header (e.g., `Season 1`, `Kanto Arc`, `Movies`).
2. **Canon Episodes:** Start lines with `#` or an episode number (e.g., `#1 – Pilot`).
3. **Filler Episodes:** Prefix filler episodes with `--` (e.g., `--#8 – The Path to the Pokémon League`).

---

### 📋 Example List to Copy & Paste

Try adding this example show list to test out all the features:

```text
Season 1
#1 – Izuku Midoriya: Origin
#2 – What It Takes to Be a Hero
#3 – Roaring Muscles
#4 – Start Line
#5 – What I Can Do For Now
#6 – Rage, You Damn Nerd
#7 – Deku vs. Kacchan
#8 – Bakugo's Start Line
#9 – Yeah, Just Do Your Best, Iida!
#10 – Encounter with the Unknown
#11 – Game Over
#12 – All Might
#13 – In Each of Our Hearts

Season 2
#14 – That's the Idea, Ochaco
#15 – Roaring Sports Festival
#16 – In Their Own Quirky Ways
#17 – Strategy, Strategy, Strategy
#18 – Cavalry Battle Finale
#19 – The Boy Born with Everything
#20 – Victory or Defeat
#21 – Battle on, Challengers!
#22 – Bakugo vs. Uraraka
#23 – Shoto Todoroki: Origin
#24 – Fight On, Iida
#25 – Todoroki vs. Bakugo
#26 – Time to Pick Some Names
#27 – Bizarre! Gran Torino Appears
#28 – Midoriya and Shigaraki
#29 – Hero Killer: Stain vs. U.A. Students
#30 – Climax
#31 – The Aftermath of Hero Killer: Stain
#32 – Everyone's Internships
--#33 – Listen Up!! A Tale from the Past
#34 – Gear up for Final Exams
#35 – Yaoyorozu Rising
#36 – Stripping the Varnishes
#37 – Katsuki Bakugo: Origin
#38 – Encounter
> **NOTE:** Currently in development.

![GitHub Downloads (all assets, all releases)](https://img.shields.io/github/downloads/barasalah2/Aerial-Launcher/total?label=All%20Release%20Downloads) ![GitHub Downloads (all assets, latest release)](https://img.shields.io/github/downloads/barasalah2/Aerial-Launcher/latest/total?label=Latest%20Release%20Downloads)

![GitHub License](https://img.shields.io/github/license/barasalah2/Aerial-Launcher?label=License) ![GitHub Actions Workflow Status](https://img.shields.io/github/actions/workflow/status/barasalah2/Aerial-Launcher/release.yml?label=Build) ![GitHub Repo Size](https://img.shields.io/github/repo-size/barasalah2/Aerial-Launcher?label=Repo%20Size) ![GitHub package.json Version](https://img.shields.io/github/package-json/v/barasalah2/Aerial-Launcher?label=Current%20Version) ![GitHub last commit](https://img.shields.io/github/last-commit/barasalah2/Aerial-Launcher?label=Last%20Commit)

> [!IMPORTANT]
>
> - None developer of this application is associated with Epic Games.
> - **_Since this project is Open-Source, be careful if you download the installer for a version from sources other than this repository, those other sources may have malicious code_**.

## About this fork

This is [barasalah2/Aerial-Launcher](https://github.com/barasalah2/Aerial-Launcher), a fork of [Ciensprog/Aerial-Launcher](https://github.com/Ciensprog/Aerial-Launcher) 1.12.3. It fixes what broke with the Epic Games Launcher v2 update (October 2026) and adds features from [Mikro900ytpl's fork](https://github.com/Mikro900ytpl/Aerial-Launcher), which were reviewed and hardened before merging.

**Download:** `Aerial.Launcher-1.20.0.Setup.exe` from this fork's [releases](https://github.com/barasalah2/Aerial-Launcher/releases). It uses the same data folder as the original (`%APPDATA%\aerial-launcher-data`), so your accounts and settings carry over.

> [!WARNING]
> Since 1.20.0 your saved logins are encrypted. Older versions and the original Aerial can't log in with them afterwards. The key is in `%APPDATA%\Aerial Launcher`: if you delete that folder or move to another PC, add your accounts again.

> [!IMPORTANT]
> Keep **Epic Games Launcher running** when you launch Fortnite from Aerial. With EGL v2 the game needs it, and Aerial tells you if it isn't running.

### Fixes

- **"UE::IoStore::SignatureError (Pak is invalid)" when launching:** Aerial now passes the `-eglv2` arguments the game needs since the EGL v2 update.
- **Empty Home and Alerts:** Epic stopped accepting the app-level token for mission alerts, so they're now loaded with your first account. Home shows an error instead of an empty day if loading fails.
- **Detect path and game version:** both are read from EGL v2's install list, since its old files are gone.
- **Launch errors say why:** game not found in the path, Epic Games Launcher not running, or sign-in failed.
- **Settings turned "auto daily quests" back on when saving:** fixed.
- **Disabled account selectors could still be cleared:** fixed.

### New features

- **Llama Manager:** per-account llama shop, opening packs and choice packs, plus bulk Mini and Upgrade llama purchases across accounts. Every purchase asks for confirmation with the total cost. V-Bucks offers can't be bought here.
- **Collection Book:** level heroes, schematics, defenders and survivors to a target level, and slot items into the Collection Book. Slotting is permanent, so it always asks first, and favorited items are never slotted.
- **Item Shop:** browse the Battle Royale shop, filter it by type (outfits, emotes, bundles and more), show only what's new today, sort by leave date, newest, price or name, see what each bundle includes, and click a photo to see it full size. Pick a main account to mark every item as owned, partly owned or not owned, and show only the ones it doesn't own. Set a creator code, buy and gift items. Buying and gifting show each account's balance and only let you pick accounts that can pay; a gift is sent from one account. The Gift window checks with Epic first and says if the player already owns the item or can't receive it. Heart items to remember to gift them: Aerial reminds you when it opens and lists them on the Alerts page, and each one leaves the list once you gift it. Every offer is checked against Epic's own catalog and price before anything is sent.
- **Locker:** see every cosmetic an account owns, with search and type filters.
- **Party friend requests:** look up players (Epic, PSN, Xbox, Nintendo, Steam) and send or accept friend requests per account.
- **Games Launcher:** launch your other installed Epic games with a selected account, with each game's icon. Fortnite and Unreal Engine are excluded.
- **Free Games:** see Epic's weekly free games and which of your accounts have claimed them, also on the Alerts page. Claim opens the game's store page signed in as that account (you click Get and Place Order), and a notification lists the accounts that haven't claimed a new free game.
- **STW Shop:** buy items from the Save the World event and weekly shops.
- **DQ Weapons:** find your schematics with 6 perks and chain lightning.
- **Account Info, Storm Shields and Ban Status.** Homebase Name and Unlock are tabs on the Storm Shields page.
- **Cloud Storage:** view your game settings files, download them, or copy them to other accounts.
- **Account Export:** save an account's details to a file you choose. Tokens and secrets are removed.
- **Auto-kick from the log file:** detect the end of a mission from Fortnite's log file. Every action is off until you turn it on.
- **Daily Quests:** pick quests for Auto Daily Quests to replace, and claim for the whole party. Each account shows its V-Bucks now and after its quests are done.
- **Party status** and an **alerts-done checker**, the endurance wave on claimed rewards, and one history row per account claim.
- **Quick search (Ctrl+K):** jump to any page or switch account from the keyboard.
- **One account picker everywhere:** all accounts or a whole tag in one click. Pages that only read data load your accounts when you open them.
- **Settings > Appearance:** themes, STW zone accent colours, sidebar order and a compact sidebar.
- **Japanese** translation.

Left out on purpose: Mission swap, the custom proxy launch option, the copy-launch-command button and Sprites. They modify what the game sees or sign in as the Fortnite game client instead of using Epic's public API, which could get accounts banned.

### Privacy

- Aerial talks to Epic's own servers (`*.epicgames.com`).
- It also reads Epic's public free games list and each account's Epic library (both on Epic's servers).
- It also contacts [fortnite-api.com](https://fortnite-api.com) for the public Item Shop list, the cosmetics list and item icons, a public shop snapshot on GitHub when fortnite-api.com is down, `api.miadsc.xyz` for STW item images, and this fork on GitHub for update checks. No account data, tokens or names are sent to any of them.
- Everything Aerial saves stays in `%APPDATA%\aerial-launcher-data`, except files you export or download yourself (Account Export, Cloud Storage, World Info), which go where you choose.

> [!NOTE]
> The in-app "new version" notice checks this fork's releases.

# Aerial Launcher

A Windows desktop application (based on Potato Launcher) to manage things on Fortnite STW.

<p align="center">
  <img src="./app-preview.png" alt="Current Alerts with today's rewards, items to gift/buy and V-Bucks missions" width="800" />
</p>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/item-shop.png" alt="Item Shop" />
      <p align="center"><b>Item Shop</b><br />Filter by type or section, or show only what's new today</p>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/gift.png" alt="Gifting" />
      <p align="center"><b>Gifting</b><br />Pick the account that pays and see its balance after the gift</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/daily-quests.png" alt="Daily Quests" />
      <p align="center"><b>Daily Quests</b><br />V-Bucks now and after the quests are done</p>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/quick-search.png" alt="Quick search (Ctrl+K)" />
      <p align="center"><b>Quick search (Ctrl+K)</b><br />Jump to a page or switch account</p>
    </td>
  </tr>
</table>

The accounts and missions in these screenshots are examples.

## Development Motivation (Lore)

Most STW players can agree that most of us reach a point where we start using alts to progress even more in the game. Training, doing vbucks on alts, preparing missions... And we end up using discord bots to make our life's easier, leaving missions earlier, and claiming chests on loading screens. The main purpose of the launcher is to have all this features in the same place, storing all the information locally. Have to give some credits to Fresh and Kuda for giving me ideas and their opinion during the development, and then obviously credits to me (Ciensprog) as I'm developing the entirety of Aerial alone.

I must clarify that I am a hispanic player and given how large many communities can be, I have realised that there are many projects but few are developed by hispanic players and that's kinda lame.

There are Discord bots that can facilitate many things, for utilities and account administration and that is cool, I was very interested in the idea of creating something similar and sharing with my friends. There was already an open source application (Potato Launcher) to manage STW accounts, but as everyone can agree now, its really outdated. My main idea when I started developing Aerial was to remake a new Potato-Launcher but with all the new implementations that we've had along the years, such as kalp, ca, autokick, hl, bulk operations... And all the premium features that discord bot owners put behind a pay-wall.

As a Software Developer I felt motivated to develop an Open-Source project that serves the community and the grinders in a daily basis.

But what does it mean that this project is Open-Source? It is very simple, to ensure that no one thinks or defames the project as a virus, the hole source of every version of Aerial-Launcher will remain open to the public. Everyone can go and look through the source code and check if there's anything malicious in it.

## Table of Contents

- [Aerial Launcher](#aerial-launcher)
  - [Development Motivation (Lore)](#development-motivation-lore)
  - [Table of Contents](#table-of-contents)
  - [Installation](#installation)
    - [Good To Know](#good-to-know)
      - [Synchronize existing `accounts.json` from Potato Launcher](#synchronize-existing-accountsjson-from-potato-launcher)
      - [Update Application](#update-application)
  - [Features](#features)
    - [Settings](#settings)
      - [Epic Games Settings](#epic-games-settings)
      - [Custom Path](#custom-path)
      - [Custom Display Name](#custom-display-name)
    - [Accounts in Launcher](#accounts-in-launcher)
      - [Add Accounts](#add-accounts)
      - [Remove Accounts](#remove-accounts)
      - [Launch Game](#launch-game)
      - [Generate Exchange Code](#generate-exchange-code)
      - [STW News Profile](#stw-news-profile)
  - [🤝 Contributing](#-contributing)

## Installation

You can download the latest release (Aerial.Launcher-x.x.x.Setup.exe) from [releases](https://github.com/barasalah2/Aerial-Launcher/releases) page.

### Good To Know

Since this application is not code signed, when you try to install you will see a blue (or another color/style) dialog modal to confirm if you want to proceed, it only happens the first time you install.

This folder is being using to save any settings `C:\Users\YOUR_USER\AppData\Roaming\aerial-launcher-data` inside this folder you can find an `accounts.json` file with all your accounts previously added.

#### Synchronize existing `accounts.json` from Potato Launcher

If you are using Potato Launcher you can use your existing `accounts.json` file with Aerial Launcher. You can synchronize doing this:

> Remember replace YOUR_USER text with your user.

1. Copy `accounts.json` file from `C:\Users\YOUR_USER\AppData\Roaming\a.bakedpotato\fnappv2` folder.
1. Go to `C:\Users\YOUR_USER\AppData\Roaming\aerial-launcher-data` folder and paste `accounts.json` file.
1. Restart launcher and your accounts should be loaded.

#### Update Application

When a new version is available, you will see a notification in the home section with a link to the project repository release page.

## Features

> Note: new features are still in development.

### Settings

#### Epic Games Settings

From the selected account, you will be redirected to your account settings on the Epic Games website.

#### Custom Path

By default, the directory `C:\Program Files\Epic Games\Fortnite\FortniteGame\Binaries\Win64` is used but it can be changed in settings.

#### Custom Display Name

Sometimes you could need a specific display name for identifying an account. If you want, you can change the current display name with a custom name.

> Note: this only applies visually to the launcher accounts.

### Accounts in Launcher

#### Add Accounts

You can add new accounts using any of these methods:

- Authorization Code.
- Device Auth.
- Exchange Code.

#### Remove Accounts

You can remove any account previously added.

#### Launch Game

If you want, you can launch game using "Launch Game" button, this open Fortnite Game using account selected.

#### Generate Exchange Code

Once the accounts have been added, you will be able to generate an Exchange Code for the selected account. From the same place to add account using the Exchange Code method.

#### STW News Profile

You can access the [STW News](https://stw.news/) profile of the selected account.

## 🤝 Contributing

1. [Fork this repository](https://github.com/barasalah2/Aerial-Launcher/fork).
1. Clone your fork `git clone https://github.com/YOUR_USERNAME/Aerial-Launcher.git`
1. Create a new branch `git checkout -b new-feature`. Note: replace _new-feature_ text if you want.
1. When you are ready, stage changes with `git add .`
1. Commit your changes `git commit 'my new feature'`
1. Push your commit `git push origin new-feature`
1. [Submit a Pull Request](https://github.com/barasalah2/Aerial-Launcher/pulls).

Alternatively, you can [create an issue](https://github.com/barasalah2/Aerial-Launcher/issues/new) for reporting any bugs that you find.

😂 **YES.** This is exactly the kind of commitment to the bit that can make Nix memorable.

I'd actually make the gallery an intentional part of the project rather than just dumping mascot images into `/assets`.

### 🐒 The Nix Gallery

Something like:

**Nix's many forms**

> _He has seen things. He has done things. He probably shouldn't be operating your system._

Then a grid of ridiculous portraits, all maintaining the **same chimp character/design language**.

Some pose ideas:

1. **The Default** — peace sign, cigar, huge grin. ← the canonical Nix
2. **System Administrator** — sitting at a desk, staring intensely at 15 monitors.
3. **The Thinker** — chin in hand, cigar smoke curling around him.
4. **Victory** — both arms raised, celebrating a successful operation.
5. **Suspicious** — squinting at the viewer over his sunglasses.
6. **Hacker Nix** — hoodie, keyboard, dramatic monitor glow.
7. **Beach Nix** — reclining in a deck chair with the ridiculous dress and sunglasses.
8. **Wizard Nix** — robe + staff, because _Nix sounds mystical anyway_.
9. **Angry Nix** — furiously pointing at a frozen terminal.
10. **Sleepy Nix** — passed out at the keyboard, cigar still somehow in his mouth.
11. **Corporate Nix** — suit, tie, briefcase, looking deeply disappointed.
12. **Final Boss Nix** — absurdly muscular, wings spread, cigar smoke everywhere.

And I'd keep **the same hat, dress, sunglasses, wings and cigar** across the images so there's unmistakably one mascot rather than twelve unrelated chimps.

The really fun part would be giving some of them **Linux/system-themed situations**.

For example:

> **Nix after successfully killing a runaway process**

_Chimp standing triumphantly over a smoking terminal._

😂

You could even make the gallery something of an Easter egg. The main website is serious and polished, then there's a **"Mascot"** or **"Gallery"** link that takes you into absolute nonsense.

That contrast fits an open-source project _beautifully_.

---

🚀 **Nix — Phase 1 is complete**

I’ve been working on a Linux system utility called **Nix**, and the initial version is finally in a usable state.

The goal is to build a modern replacement for [**Stacer**](https://oguzhaninan.github.io/Stacer-Web/), but rather than porting it, I’m building it from scratch with **Rust + Tauri**.

The first phase focuses heavily on storage:

- Scan your filesystem/home directory and see where your disk space went
- Interactive treemap + drill-down explorer over the same scan
- Safely reclaim trash, app caches, rotated logs, systemd journal and package-manager caches
- Every reclaim operation goes through **preview → confirm → execute → report**
- Protected paths and files are re-checked immediately before deletion
- Reports compare what Nix expected to reclaim vs. what the filesystem actually freed

Under the hood, there’s also a typed error surface, capability probing, versioned settings, a privileged helper with an exact-path allow-list, and a shared cancellation/progress system for long-running operations.

It’s **pre-alpha**, so there’s still a lot to build, but **Phase 1 is done and the explorer/reclaim pipeline is working end-to-end.**

🌐 **Site:** [https://professorblackman.github.io/nixium/index.html](https://professorblackman.github.io/nixium/index.html)

📦 **Source:** [https://github.com/professorblackman/nixium](https://github.com/professorblackman/nixium)

Would love to get some eyes on it, especially from anyone who uses Linux regularly. Feedback, criticism, ideas, and “why the hell did you do it this way?” are all welcome 😂
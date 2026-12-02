**Game Title:** LEXISNAP
**Genre:** Mobile Word / Puzzle Game
**Platform:** iOS & Android (Built with Flutter)

**Executive Overview**
LEXISNAP is a fast-paced, highly tactical mobile word-search game designed around theme-based dynamic grids. It blends the familiar swipe-to-connect mechanics of classic word puzzles with real-time multiplayer competition and continuous solo progression.

**Core Mechanics**
- **Thematic Grids:** Every game board is built around a specific subject (e.g., Biology, History, Fashion, Countries, Medicine).
- **Swipe-to-Connect:** Players continuously drag a finger across adjacent or diagonal tiles on a $5 \times 5$ character grid to construct valid words.
- **Dynamic Grid Generation:** An algorithmic "Seed & Flood" generator creates randomized grids on the fly, ensuring a predetermined distribution of target words while maintaining infinite replayability.
- **Weighted Point Economy:** Points scale exponentially based on word length to reward both speed and vocabulary depth:
    - **3 Letters:** 1 pt
    - **4 Letters:** 2 pts
    - **5 Letters:** 4 pts
    - **6 Letters:** 7 pts
    - **7+ Letters (Theme Bonus Word):** 10 pts + 3 pt speed bonus for the first claim

**Game Modes**
- **Match Mode (Real-Time Multiplayer):** Head-to-head competition where players play on individual devices against a timed clock. A live progress tracker displays the opponent's current score and discovered words in real time, creating intense psychological pressure. Matches are set up via direct player ID invites or random matchmaking.
- **Casual Mode (Solo Play):** A relaxed or timed solo mode focused on dictionary completion, finding all hidden theme words, and tracking personal stats.
    
**Key Technical Stack**
- **Frontend:** Flutter using Riverpod/Bloc state management and a custom gesture-detection canvas for smooth touch response.
- **Backend:** Firebase Realtime Database or WebSockets (Socket.IO) for low-latency score sync and room matchmaking.
    
**Future Expansion**
The underlying engine is designed to swap out alphabetical character sets for numerical values, digits ($0-9$), and algebraic operators ($+, -, \times, \div$) to support **Math Modes** (e.g., target number math puzzles, equation solvers, and sequence finders) without altering the core UI.


```bash
# 1. Check zombie processes
ps aux | grep -E "Z|defunct"

# 2. Apply security updates
sudo apt update
sudo apt list --upgradable
sudo apt upgrade -y

# 3. Reboot to apply kernel updates (when safe!)
# Check if anyone else is using the server first:
who
# Then reboot:
sudo reboot

# 4. Check memory usage details (per your earlier question)
ps aux --sort=-%mem | head -10
```
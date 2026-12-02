
## 1. Executive Summary & Gameplay Core

- **Concept:** A fast-paced, competitive real-time mobile word-search game built on thematic grids.
- **Platform:** iOS & Android (Built using Flutter).
- **Target Loop:** Select Mode ➔ Choose Theme ➔ Match ➔ Swipe-to-Connect ➔ Score Calculation ➔ Progression.
- **Match Scoring Rules:**
	- The score for each word found is based on the length of the word
    - 3 Letters: 1 pt
    - 4 Letters: 2 pts
    - 5 Letters: 4 pts
    - 6 Letters: 7 pts
    - 7+ Letters (Theme Bonus Word): 10 pts + 3 pt speed bonus (locks out for opponent).

## 2. Technical Architecture & State Management

- **Frontend (Flutter):** * `State Management`: **Riverpod** or **Bloc** (highly recommended for handling fast-paced, real-time UI changes like a timer ticking down alongside real-time opponent updates).
    - `Gesture Control`: Custom `GestureDetector` using a bounding box matrix to register swiping paths continuously.
- **Backend (Real-Time Multiplayer):**
    - `Transport Protocol`: **WebSockets** or **Firebase Realtime Database/Firestore** for syncing matches instantly.

## 3. The Grid Generation Algorithm: "Seed & Flood"

To dynamically build a grid containing a specific set of words of varying lengths (e.g., exactly one 7-letter bonus word, two 5-letter words, and three 4-letter words), a **backtracking grid injector** is the most reliable approach.

### The Pseudocode Logic

```python
FUNCTION GenerateThemeGrid(themeDictionary, targetWordCounts):
    1. Create an empty 5x5 Grid matrix filled with null values.
    
    2. Sort the theme's target words by length descending 
       (e.g., [ "MITOCHONDRIA" (truncated to grid constraints), "CELL", "DNA" ])
       
    3. FOR EACH word IN targetWords:
         PLACED = False
         TRY_LIMIT = 100 // Prevent infinite loops
         
         WHILE NOT PLACED and TRY_LIMIT > 0:
             // Find a starting position
             IF word is the first word:
                 StartCell = Random(0,4), Random(0,4)
             ELSE:
                 // Try to intersect with existing letters on the board to blend them
                 StartCell = FindIntersectionCell(word, Grid) or RandomEmptyCell()
                 
             Path = FindValidSnakePath(StartCell, length(word), Grid)
             
             IF Path is found:
                 Write word letters into Grid along Path
                 PLACED = True
             ELSE:
                 TRY_LIMIT--

    4. IF any critical word failed to place:
         Clear Grid and Re-Run GenerateThemeGrid() // Re-roll mechanism

    5. Flood-fill remaining null cells in Grid:
         Use a "Thematic Weighted Alphabet" (e.g., if Biology, inject vowels 'A, E, O' 
         and common consonants 'C, L, T, N, R' more frequently than 'X, Z, J').
         
    RETURN Grid
```

### Breakdown of the Algorithmic Constraints

1. **The Snake Path Constraint:** When placing a word, the next letter must occupy one of the 8 surrounding orthogonal/diagonal cells of the current letter, and it _cannot reuse_ a cell already occupied by the _same word path_.
2. **Intersection/Blending Optimization:** To make the board feel integrated, your `FindIntersectionCell()` lookups should scan if a word (like `GENE`) shares a letter with a word already placed (like `CELL`). If they share `E`, the algorithm can attempt to anchor `GENE` branching off that existing `E`.
3. **Weighted Flood-Fill:** If you use purely random letters to fill blanks, players get garbage combinations. By extracting a letter-frequency histogram from your thematic dictionary, the filler letters naturally form unexpected 3-letter or 4-letter secondary words, rewarding exploratory gameplay.

## 4. UI Layout & View Tree (Flutter Translation)

Based on your design layout, the Flutter widget structure will map directly into standard layouts:

```js
[Scaffold]
   └── [SafeArea]
         └── [Column]
               ├── [HeaderRow]: Top stats, Exit, Timer (0:42)
               ├── [ThemePill]: Container (Capsule shape, Text("THEME: BIOLOGY"))
               ├── [ScoreDisplay]: Text("Score: 12")
               ├── [ActiveWordPreviewBox]: Card containing current swipe sequence ("MITO")
               |
               ├── [CustomGestureDetector] <--- Handles Swipe Sensing
               │     └── [GridView.builder] (5x5 Grid GridTiles)
               │           └── [GridTile]: AnimatedContainer (Changes color when selected)
               |
               └── [OpponentProgressCard]: Bottom layout aligning to your panel layout
                     └── [Column]
                           ├── Opponent Name & Score ("Opponent: 8 pts")
                           └── [Wrap]: Spawns dynamic ChoiceChips/Badges for found words
```

### Implementing the Swipe-to-Connect Canvas in Flutter

To translate your continuous purple swipe line into Flutter code, you don't want individual button taps. Instead, wrap your `GridView` in a single `GestureDetector`:

- Use `onPanStart` and `onPanUpdate`.
- Track the global position of the user's touch (`details.localPosition`).
- Map those coordinates to the bounding boxes of your 25 grid tiles.
- When a user's finger enters a new tile's box, add it to a `List<int> selectedIndices` state variable, trigger a subtle haptic buzz (`HapticFeedback.lightImpact()`), and redraw the custom background line connecting those indices using a `CustomPainter` or a linear path overlay.

## 5. Future Expansion Matrix (Math Transition)

Your GDD should specify a modular data interface for your grid tile properties so that adapting it to math requires no architectural rewrite:

```dart
class GridTileModel {
  final String displayValue; // Can be a Letter ("M") or Digit ("3") or Operator ("+")
  final int cellIndex;
  bool isSelected;
  
  GridTileModel({required this.displayValue, required this.cellIndex, this.isSelected = false});
}
```

When a player toggles to a Math match, your dictionary provider returns equations instead of strings (e.g., target validation engine looks for combinations evaluating to a selected number).

This design document setup sets a firm engineering trajectory. Do you want to dive deeper into the exact Flutter code implementation for the `GestureDetector` bounding-box logic next?
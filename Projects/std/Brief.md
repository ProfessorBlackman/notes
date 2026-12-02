## About:
A tool to scan codebases for exposed secrets

## Features:
- scans codebase recursively
- detection using:
	- regex
	- known patterns
	- heuristics
- integrates with a pre-commit hook
- scan report generation
- blacklist directories to be excluded from scan
- search for specific secrets in codebase
- mechanism to ignore false positives
- integration with ci/cd
- user-defined regex
- scanning of specific file types
- storing hashes of scanned files to avoid scanning them again
- ability to move detected secrets to a .env
- scanning should be asynchronous

Tools:
- python (lang)
- click (for building cli apps)
- tqdm (for creating awesome progress meters)
- rich (for rich  text, tables, progress bars, syntax highlighting, markdown and more to the terminal)
> This doc contains the initial implementation of bogosort ai. This is the version submitted for the hackathon in 2024

## Scope:
- **Natural Language Querying:** need to interpret user queries like "Find all functions related to authentication" and return relevant locations in the code.
- **Codebase Analysis**: The AI should be able to parse code repositories and understand the structure (functions, classes, etc.) for better search results.
- **Language Support**: Decide which programming languages to support (e.g., Java, Python, JavaScript).

### **Key Features**:
- **Search by Functionality**: Users can search for code based on functionality (e.g., "list all authentication methods").
- **Search by Code Structure**: Queries like "find all classes that extend from X" or "get all public methods in class Y".
- **Contextual Understanding**: Understand relationships between methods and classes (e.g., related methods/functions across files).
- **Snippet Generation**: Return relevant code snippets with references to file locations.

### **Using AI Platforms (e.g., OpenAI, Mistral)**:
- **Natural Language Processing (NLP)**: Leverage AI models for converting user queries into structured search commands. OpenAI’s GPT models can be fine-tuned to handle code-related queries.
- **Code Embeddings**: Use embeddings (vector representations) for code to allow semantic search. This will enable the AI to understand code meaning beyond simple keyword matching.
- **Query Execution**: The AI will map natural language queries to code searches and return the most relevant results.

### **Architecture**:
- **Frontend**: JetBrains plugin, VS Code extension
- **Backend**: fastapi
- **Codebase Indexing**: Use **Tree-sitter** to parse and analyze the codebase, generating a searchable index.
- **AI Model Integration**: Integrate OpenAI’s or Mistral’s model through their APIs to process and interpret user queries.

### **Challenges to Consider**:
- **Complex Query Handling**: Natural language queries can be vague or complex. It may require fine-tuning of the AI model to improve accuracy.
- **Scalability**: Depending on the size of the codebase, indexing and searching efficiently might be a challenge.
- **Code Understanding**: The AI will need to understand code dependencies, imports, and the context around methods/functions.

### **Tools & Technologies**:
- **Frontend**: Jetbrains plugin, vs code extension.
- **Backend**: fastapi
- **Database**: sqlite
- **AI API**: Use OpenAI’s GPT models (or any internal AI models available to you) for natural language query interpretation.
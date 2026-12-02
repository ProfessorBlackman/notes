### **Transmission of Sensitive Data (Codebase Paths and Contents)**

- **Concern**: The project deals with transmitting sensitive codebase paths and possibly file contents between the extension and the backend server. If not properly secured, this data could be intercepted or leaked, leading to potential intellectual property theft or exposure of sensitive code.
- **Mitigation**:
    - The backend is run locally by the user of the extension

### **Injection Attacks (Query Parameter)**

- **Concern**: If the search query is not properly sanitized, it might be susceptible to injection attacks, such as SQL Injection or Command Injection, depending on how it is processed.
- **Mitigation**:
    - Always **sanitize and validate** the search query on both the client (VS Code extension) and server-side (FastAPI).
    - I'm using sqlalchemy to handle queries safely

### **Local File Access**

- **Concern**: The extension works with local file paths on the user's machine. If not handled securely, malicious actors could exploit the extension to gain access to sensitive files on the local machine.
- **Mitigation**:
    - The user doesn't provide the project's path. The extension fetches it with the vscode api

### **Exposure of the Internal Search Results**

- **Concern**: The search results might contain sensitive code snippets or proprietary algorithms that could be leaked if the response is not secured.
- **Mitigation**:
    - The backend is run locally and hence the user is in charge of their data security
    - The application only sends metadata without actual code

### **Insecure Storage of Search Queries**

- **Concern**: If you log search queries or store them on the server, they could contain sensitive information that may expose parts of the codebase.
- **Mitigation**:
    - Search queries aren't stored
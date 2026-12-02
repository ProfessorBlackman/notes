## 1. Introduction to Software Testing

Software testing checks if a program works the way it should.

- You run a program with test data.
- You compare the actual result to the expected result.
- The goal is to find defects before users do.

## 2. Principles of Software Testing

These are rules that guide how you test well.

- Testing shows the presence of defects, not their absence.
- Exhaustive testing is impossible. You cannot test every input.
- Early testing saves time and money.
- Defects cluster in a few modules.
- Repeating the same tests stops finding new bugs (pesticide paradox).
- Testing depends on context. A banking app and a game need different approaches.
- No errors does not mean the software is usable. It may still fail user needs.

## 3. Software Testing Terminologies

Learn to separate these terms. Exam questions often test the difference.

### 3.1 Bug
A coding mistake that causes unexpected behavior in the program.

### 3.2 Defect
A difference between the expected result and the actual result.

### 3.3 Error
A mistake made by a person, usually the developer, during coding or design.

### 3.4 Fault
A flaw in the code that can cause the software to fail. A fault comes from an error.

### 3.5 Failure
The point where the software stops working as expected, visible to the user.

### 3.6 Debugging
The process of finding and fixing the cause of a bug.

### 3.7 RIP Model
Explains how a fault becomes a failure:

- Reachability: the faulty code must be executed.
- Infection: the fault must corrupt the program state.
- Propagation: the corrupted state must affect the output.

If all three happen, the fault turns into a visible failure.

## 4. Testing Maturity Model (TMM)

TMM measures how mature an organization's testing process is. It has 5 levels:

1. Initial: testing is chaotic, no clear process.
2. Phase Definition: testing follows the coding phase.
3. Integration: testing is planned and organized early.
4. Management and Measurement: testing is measured and controlled with metrics.
5. Optimization: testing improves continuously through defect prevention.

## 5. Verification & Validation (V&V)

Two different questions you ask about software.

- Verification: Are you building the product right? Checks documents, design, code.
- Validation: Are you building the right product? Checks the actual working software against user needs.

## 6. Software Testing Levels

Testing happens in stages, from small pieces to the full system.

### 6.1 Acceptance Testing
Checks if the system meets business needs. Done by the client or end user.

### 6.2 System Testing
Checks the complete, integrated system against the full requirements.

### 6.3 Integration Testing
Checks how different modules work together after being combined.

### 6.4 Module Testing
Checks a group of related units working together as one component.

### 6.5 Unit Testing
Checks a single unit or function in isolation. Usually done by the developer.

## 7. Regression Testing

Re-running existing tests after a code change.

- Confirms new changes did not break old features.
- Common after bug fixes, updates, or new features.

## 8. Functional Testing vs Non-Functional Testing

- Functional testing: checks what the system does. Example: login works with correct credentials.
- Non-functional testing: checks how well the system does it. Example: speed, security, usability.

## 9. Object Oriented Testing

Testing applied to object oriented programs. It focuses on:

- Class testing: checking individual classes and their methods.
- Interaction testing: checking how objects communicate with each other.
- Inheritance testing: checking that child classes behave correctly.

## 10. Simulations & Experiment

### 10.1 Random Testing (RT)
Test inputs are chosen randomly from the input space, without a fixed plan.

### 10.2 Failure Patterns
The study of how failures are distributed across the input space. Helps you predict where more bugs may hide.

### 10.3 Fault Injection and Error Seeding
You deliberately insert known faults into the code. Then you check if your tests catch them. This measures how effective your test suite is.

### 10.4 Mutation Testing (Experiment)
You make small changes (mutants) to the code. Then you run your tests.

- If a test fails, the mutant is killed. Your test suite works.
- If a test still passes, the mutant survives. Your test suite has a gap.

## 11. White-Box vs Black-Box Testing Techniques

- White-box testing: you test based on the internal code structure. You need to see the code.
- Black-box testing: you test based on inputs and outputs only. You do not need to see the code.

### 11.1 Equivalence Partitioning (EP)
You divide input data into groups (partitions) that should behave the same way. You test one value from each group instead of every value.

### 11.2 Boundary Value Analysis (BVA)
You test the edges of input ranges, since bugs often hide at boundaries. Example: for an age field 18 to 60, you test 17, 18, 60, and 61.

### 11.3 Statement Coverage
Checks if every line of code has been executed at least once during testing.

### 11.4 Branch Coverage
Checks if every decision point (if, else, switch) has been tested in both true and false directions.

### 11.5 Path Coverage
Checks if every possible route through the code has been tested. This is the most thorough but hardest to achieve fully.

### 11.6 Cyclomatic Complexity
A number that measures how complex a program's logic is, based on decision points.

- Higher number means more paths, more complexity, more testing needed.
- Formula: V(G) = E - N + 2, where E is edges and N is nodes in the control flow graph.

## 12. Software Testing Tools

Software that helps automate or manage the testing process.

- Selenium: automates testing for web applications.
- JUnit: used for unit testing in Java.
- JMeter: tests performance and load.
- Postman: tests APIs.
- Bugzilla or Jira: tracks bugs and defects.

## Quick Exam Prep Tips

- Memorize the RIP model order: Reachability, Infection, Propagation.
- Know the difference between bug, error, fault, defect, and failure. This is a common exam trap.
- Compare white-box vs black-box with clear examples.
- Practice calculating cyclomatic complexity with a control flow graph.
- Remember TMM has 5 levels, similar in structure to CMM.
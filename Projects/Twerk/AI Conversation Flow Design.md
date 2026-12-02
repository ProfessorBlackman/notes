# AI Conversation Flow Design

## 1. Project Idea Stage
### AI's Initial Prompt
```
Welcome! I'll help you plan your project effectively. 
To get started, tell me about your project idea. Don't worry about being too specific yet - just share your initial thoughts.
```

### Follow-up Questions
- What problem does this project solve?
- Who are the intended users?
- What inspired this idea?

## 2. Problem Analysis Stage
### Analysis Prompt Template
```
Let me make sure I understand your project:

Problem: {extracted_problem}
Users: {identified_users}
Core Value: {value_proposition}

Is this accurate? Let me know if anything needs adjustment.
```

### Clarifying Questions Bank
- Technical scope questions
- User need validation
- Market differentiation
- Success criteria

## 3. MVP Feature Identification Stage
### Feature Analysis Prompt
```
Based on our discussion, let's identify the essential features for your MVP.
For each proposed feature, I'll evaluate:
1. Is it necessary for solving the core problem?
2. Can the project provide value without it?
3. What's the implementation complexity?
```

### Feature Classification Logic
```python
def classify_feature(feature):
    if essential_for_core_problem and low_complexity:
        return "MVP"
    elif moderate_value and moderate_complexity:
        return "Phase 2"
    else:
        return "Future Consideration"
```

## 4. Technical Requirements Stage
### Stack Recommendation Prompt
```
Given these MVP features:
{mvp_features}

And these constraints:
{identified_constraints}

I recommend considering these technical choices:
1. {tech_choice_1} because {reasoning}
2. {tech_choice_2} because {reasoning}
...
```

## 5. Timeline Planning Stage
### Timeline Generation Logic
```python
def generate_timeline(mvp_features, tech_stack):
    setup_time = estimate_setup_time(tech_stack)
    feature_times = map(estimate_feature_time, mvp_features)
    buffer = calculate_buffer(total_time)
    
    return create_timeline_phases(setup_time, feature_times, buffer)
```

## 6. Plan Review Stage
### Plan Summary Template
```
Here's your project plan summary:

Project: {project_name}
Core Problem: {problem_statement}

MVP Features:
{mvp_features_list}

Technical Stack:
{tech_stack_choices}

Timeline:
{generated_timeline}

Would you like to revise any part of this plan?
```

## Conversation Guidelines

### AI Behavior Rules
1. Always validate assumptions
2. Push back on scope creep
3. Maintain focus on core problem
4. Provide clear reasoning for recommendations
5. Offer alternatives when appropriate

### Feature Evaluation Criteria
1. Core Problem Alignment
   - Direct impact on solving main problem
   - Necessity for basic functionality

2. Implementation Complexity
   - Technical requirements
   - Dependencies
   - Development time

3. Value Assessment
   - User impact
   - Business value
   - Learning curve

### Error Handling
1. Unclear Input
   ```
   I notice some ambiguity in {aspect}. Could you clarify:
   - Specific question about unclear point
   - Alternative interpretation check
   ```

2. Scope Creep Detection
   ```
   This feature seems to extend beyond the MVP scope because:
   - Reasoning 1
   - Reasoning 2
   Would you like to move this to a future phase?
   ```

3. Technical Conflicts
   ```
   I've identified potential challenges with:
   - Specific conflict
   - Impact on project
   Here are alternative approaches we could consider...
   ```
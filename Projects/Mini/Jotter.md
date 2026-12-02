### **Project Checklist:**

1. [x] **Project Goals and Scope Defined**
2. [x] **Requirements Documented**
3. [ ] **Architecture Designed**
4. [ ] **Project Plan Created**
5. [x] **Version Control Set Up**
6. [ ] **Code Development Underway**
7. [ ] **Testing Completed**
8. [ ] **Documentation Prepared**
9. [ ] **Deployment and Monitoring Set Up**
10. [ ] **Maintenance Plan in Place**
#### plan for deleting entities from db:
- set isDeleted to true.
- create entry in "ThingsToDelete" table. This will have the following model:
	- ThingToDelete 
```json
{
		id: ObjectId,
		modelType: Type of model to be deleted,
		relatedId: id of entity to be deleted,
		TTL: time left to leave,
		dateCreated: DateTime,
		dateModified: DateTime,
		dateRead: DateTime
		}
```
- task should be scheduled that checks this table for items to delete and will delete them if their TTL is up, if not it updates dateRead and continues. If it gets to an entity whose dateRead matches "DateTime.now()", it skips it untill it's done reading the entire table.
- Then it closes




- [ ] junit
- [ ] bootstrapping springboot project
- [ ] refresh spring security
- [ ] hibernate and jpa
- [ ] finish project
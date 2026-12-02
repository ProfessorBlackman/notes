## Contacts
### Child
```typescript
interface Child {
name: string,
age: number,
gender: "male" | "female",
dob: date,
admissionDate: date,
broughtInBy: string,
tribe: string,
languagesSpoken: string[],
hometown: string,
district: string,
region: string,
guardians:[{
guardianName: string,
guardianContact: string,
relationToChild: string,
lastKnownLocation: string
}]
schoolAttended: string,
medicalConditions: string[],
reasonForAdmission: string,
shelterDuration: "temporal" | "permanent",
dateOfDeparture: date,
DevelopmentBeforeDeparture: string[],
admittingOfficer: string,
admittingOfficerSignature: binary,
contextualNotes
}
```
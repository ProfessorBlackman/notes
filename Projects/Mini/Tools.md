***Database:*** MongoDB
***Caching:*** Redis
***emailing service:*** For dev: gmail, for prod: sendgrid/ses
***cloud:*** AWS
***backend:*** java/spring boot
***frontend:*** javascript/reactjs
***analytics:*** To be decided
***monitoring and observation:*** Prometheus with grafana
***api documentation:*** swagger, redoc
***logging:*** Sentry
***Containerization:*** Docker
***CI/CD:*** Github actions



## Development:
- intellij Idea - Backend
- Web Storm: frontend


`longUrl` | String | The final destination URL. | required
`customSlug` | String | The custom slug to add to the short url | not required


`gateConfig` | Map (Object) | Defines the access requirements before the redirection happens. | not required

`gateConfig.type` | String | `none`, `password`, or `form`. | not required

`gateConfig.passwordHash` | String | Stored securely as a salted hash (if type is `password`). | required if type selected is `password`

`gateConfig.formFields` | Array of Strings | Fields to capture (e.g., `["email", "name"]` user can add the fields). | required if type selected is `form`

`expiresAt` | Timestamp | Time when the link should cease functioning. Won't expire if left empty | not required
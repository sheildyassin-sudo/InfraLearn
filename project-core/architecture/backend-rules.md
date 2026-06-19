\# InfraLearn Backend Rules



\# Backend Philosophy



The backend is the source of truth.



All critical systems must be:

\- server-validated

\- secure

\- scalable

\- reliable



\---



\# Backend Responsibilities



The backend controls:

\- authentication

\- enrollments

\- progression

\- lesson access

\- module access

\- analytics

\- permissions



\---



\# Access Validation Rules



Never trust client state alone.



All protected systems must validate:

\- authentication

\- enrollment state

\- progression state

\- permissions



\---



\# Sequential Progression Rules



Progression must:

\- remain database-driven

\- remain synchronized

\- remain validated server-side



The backend must:

\- prevent invalid lesson access

\- prevent invalid module unlocking

\- prevent inconsistent progression



\---



\# Server Actions Rules



Server Actions must:

\- remain clean

\- remain modular

\- validate inputs

\- handle errors safely



Avoid:

\- oversized server actions

\- duplicated business logic



\---



\# Security Rules



Protect:

\- premium content

\- instructor systems

\- admin systems

\- future payment systems



All protected logic remains server-side.



\---



\# Database Communication Rules



Queries must:

\- remain optimized

\- avoid unnecessary nesting

\- preserve type safety

\- preserve integrity



\---



\# Error Handling Rules



Errors must:

\- remain understandable

\- remain safe

\- avoid leaking internals



Avoid:

\- silent failures

\- unstable responses



\---



\# Revalidation Rules



Every mutation must:

\- revalidate affected pages

\- refresh progression

\- refresh dashboard state

\- refresh course state



Avoid stale UI at all costs.



\---



\# Scalability Rules



Backend systems must support:

\- large user bases

\- large course libraries

\- future SaaS systems

\- future analytics systems

\- future AI systems



Avoid:

\- architecture shortcuts

\- tightly coupled logic



\---



\# Backend Quality Standard



The backend must feel:

\- stable

\- secure

\- scalable

\- enterprise-grade


# Dataverse Seeds & Schema


## Organization Hierarchy & Positions
From **company hirarchy and possisions.xlsx** we seed:
- `Position` (positionName, positionKey, seniorityRank, parentPositionId optional)
- `OrganizationUnit` (derived from existing SS/LP/CC groups where available)
- `OrgAssignment` (employees → units → positions; scaffolded)

Scripts: `scripts/import_org.ps1`
Power BI measures: `powerbi/measures_org.dax`

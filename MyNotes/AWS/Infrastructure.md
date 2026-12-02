## AWS data centers
The foundation for the AWS infrastructure is the data centers.
Data centers usually have specific characteristics, such as the following:
- They are a location where the actual physical data resides and data processing occurs.
- They house physical servers (typically 50,000 to 80,000 servers).
- They are online.
- All data centers are online.
- No data center is cold (or not being used).

Also, data centers contain AWS custom network  equipment, such as the following:
- Multi-original design manufacturer (ODM) sourced hardware
- Amazon custom network protocol stack
- houses about 50k to 80k physical servers.

## Availability Zones
- Each Availability Zone is made up of one or more data centers.
- Availability Zones are designed for fault isolation.
- Availability Zones are interconnected with other Availability Zones by using high speed private links.
- You choose your Availability Zones.
- AWS recommends replicating across Availability Zones for resiliency.

## AWS Regions
- is a geographic region
- each region is made up of 2 or more availability zones
- you control and activate data replication across regions
- communication between them uses aws backbone network connections infra

## Points of Presence
- consists of 205 edge locations and 11 regional edge caches
- used with cloudfront or route 53
- regional edge caches are used for content with infrequent access

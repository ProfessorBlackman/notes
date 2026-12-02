## Network topologies
- a topology is a pattern that shows how nodes connect to each other
- comp. networks uses topologies to share info.

### Physical topologies
- how devices are connected in a network
- **Bus topology:** all devices are positioned along a single cable.
	- Also called line or backbone topology
	- Only allows one computer to send a signal at a time
- **Star topology:** every node is directly connected to one central switch by using coaxial, twisted-par, or fiber-optic cables.
- **Mesh topology:** is a complex structure of connections where nodes are interconnected. 
	- partial-mesh topology, all devices are connected to at least two other devices
	- full-mesh topology, all nodes are interconnected. It provides redundancy for the network and is expensive because each node needs to have multiple adapters and cables
- **Hybrid topology:** combines two or more topology structures.
	- star-bus is the most common hybrid today

### Logical topologies
- is how data moves through a network
- AWS VPC is an example of a logical topology
- **Bus topology:**
	- The logical topology and data flow on the network also follows the route of the cable, it moves in one direction. 
	- This is simple to configure; however, it only allows one computer to send a signal at a time, which can cause network collisions that will bring down the network. 
- **Star topology:**
	- The logical topology works with the central switch managing data transmission. Data that is sent from any node on the network must pass through the central switch to reach its destination. The central switch can also function as a repeater to prevent data loss.
- **Mesh topology:** 
	- A mesh topology is a complex structure of connections that are similar to peer-to-peer, where the nodes are interconnected. Mesh networks can be full mesh or partial mesh. 
	- In a partial-meshtopology, all devices are connected to at least two other devices. 
	- In a full-mesh topology, all nodes are interconnected. A full-mesh topology provides full redundancy for the network. It is an expensive topology because it requires each node to have multiple network adapters and cables. You will most likely find a full-mesh topology in a WAN. 
- **Hybrid topology:**
	- A hybrid topology combines two or more different topology structures. It is usually found in large organizations where separate departments have personalized network topologies to accommodate their network usage and other requirements. 
	- Today, the star-bus topology is the most common hybrid topology. 
- **VPC topology:**
	- Is a virtual network that allows you to launch AWS resources that you define. It’s a logical network. 
### Amazon VPC
- is a virtual network that lets you launch AWS resources you define.
## Network Management
- is a representation of how data is managed, and how applications are hosted in a network
- defines the roles and relationships of the devices in your network
### Client-server model
- data management and application hosting are centralized at the server and distributed to the clients.
### Peer-to-peer model
- each node has it's own data and applications and is responsible for it's own management and security

## Network Protocols
- defines the rules for formatting and transmitting data between devices on a network.
- typically operates at layer 3 (Network) and layer 4 (transport) of the OSI model.
- **Connection-oriented protocol:** requires a connection to be established
	- has a larger overhead because it ensures a connection is established
	- checks if message was received. If yes, a session is then established.
	- uses synchronous communication. Example is a websocket connection
- **Connectionless protocol:** doesn't require a connection to be established
	- doesn't need to ensure the destination is available and ready to recieve data
	- does not require a session b/n sender and reciever
	- uses asynchronous communication
	- has little overhead. An example is email sending
### Examples
- **TCP/IP:** is a connection oriented protocol. Data sent via this protocol is broken down into smaller chunks (packets). The goal is to support an interconnection of networks.
- **TCP:** is great for transferring important files since there is a guarantee of connection, even though there is a larger overhead (time). 
	- With TCP, there is something called the TCP handshake. This handshake is comprised of three messages:
	- Synchronize (SYN)
	- Synchronize/Acknowledge (SYN/ACK)
	- Acknowledge (ACK)
- During this handshake, the protocol establishes parameters that support the data transfer between two hosts. For example:
	- Host A sends a SYN packet to Host B. 
	- Host B sends the SYN with an ACK attached to acknowledge that they received it with the message back to Host A.
	- Host A sends the last message with ACK to Host B letting them know they received the SYN/ACK message.
- **UDP:** uses connectionless communication and there is no guarantee of the delivery or ordering of data. The best example and use case of UDP is media. When streaming services such as a movie, UDP is used because it is fast, however, there are times when you might see buffering and things may seem off or out of order like the words do not match up to the picture. That is UDP delivering the data and the streaming service trying to order the data as UDP doesn’t guarantee the order or delivery.

### Transmission Control Protocol (TCP)
- when troubleshooting, you can use tools like wireshark or tcpdump on a linux to understand where packets are getting lost in communication.
- great for transferring important files
- gracefully closes communication b/n sender and reciever:
	- Finish (FIN)
	- Finish/Acknowledge (FIN/ACK)
	- Acknowledge (ACK)
- There are also something called reset (RST) flags when a connection closes abruptly and causes an error.

### User Datagram Protocol (UDP)
- lower overhead and is faster than tcp
- no guarantee all your data will get there, or in the right order
- streaming services use udp, hence why there is buffering and things can seem out of order, like words do not match the current scene. This is because udp delivers the data and the streaming service tries to order the data.
- doesn't provide a three-way handshake like TCP
- has a minimum set of functions and is considered unreliable compared to TCP
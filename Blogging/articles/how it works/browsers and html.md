## How Browsers Render HTML
### Introduction:
There are many web browsers in the world today, I bet I can name 5 off head: Google Chrome, Mozilla Firefox, Brave, Microsoft Edge, and Google Chrome 😃
Web developers and in recent times AI are capable of creating stunning, beautiful websites using html, css, and javascript (all the fancy frontend frameworks, i.e. nextjs, angular, vue, e.t.c). Html gives website structure, css adds beauty, and Javascript comes and fucks everything up 😠, I'm kidding Javascript is used to manipulate elements on a webpage (e.g.  when you post something on twitter.com javascript is used to send what you posted to twitter's servers where it'll be stored, also javascript can be used for more complex staff like 3d animations in the browser using three.js).
Have you ever wondered how browsers render the webpages we see?
Well, that's a question I wanted an answer to, and now I have it. Ladies and gentlemen of the web,it is with great pleasure that I give you the steps a browser takes to render webpages using google.com as an example 👏👏

1. **Navigation and Request:**
	The rendering begins when a user navigates to a webpage in this case google.com by entering a url or clicking a link. The browser performs a DNS lookup to find the server's IP address and establishes a connection using a TCP handshake. If the connection is secure (HTTPS), a TLS negotiation occurs to ensure data is encrypted before any content is requested. 
	(Don't worry I'll cover this step in another article 😃)
2. **Response and Initial HTML Parsing:**
	Once the connection is established, the browser sends an HTTP GET request to retrieve the webpage (html, css, and javascript files) from google's servers.
	The time it takes for the browser to recieve a response from your server is crucial, you do not want your users waiting too long for your webpage to render.
3. **Building the DOM:**
	The browser parses the html document it recieved from google's servers to create the Document Object Model (DOM). It breaks down the html code into tokens (elements, attributes, etc), this is called tokenization. These tokens are organized into a tree structure that represents the document's hierarchy, this is the DOM. Each element in the html document becomes a node in the tree. The DOM is essential for browsers to understand the structure and content of the webpage. (If you don't know what a tree structure is, think of your family tree, a similar structure is what's being refered to here 😃). 
	This process is typically written in languages like C++ for performance reasons.
1. **Fetching CSS and Building the CSSOM:**
	As the browser parses the HTML, it encounters linked CSS files. It makes requests to fetch these files. Upon receiving them, it parses the files and other CSS(inline, or internal) into a tree structure called the CSS Object Model. This structure contains all the styling rules that'll be applied to the elements in the DOM.
5. **Creating the Render Tree:**
	With both the DOM and CSSOM constructed, the browser combines them to create the render tree, this tree contains only the elements that will be visible on the screen, along with their corresponding styles. Elements that are hidden are excluded from this tree.
6. **Layout Calculation:**
	Once the render tree is ready, the browser calculates the exact position and size of each element. It determines where text should wrap, for example, the browser at this point determines where the search box on the google webpage should be, where the google logo should be.
	It then computes the final position of every pixel on the screen. 
7. **Painting / Rendering:**
	Finally, the browser paints the elements onto the screen. This involves filling in pixels based on the information from the render tree, effectively displaying the google web page to the user.
8. **JavaScript Processing:**
	Here comes JavaScript, ready to fuck things up 😠
	At this point the rendering is done but you can trigger the re-rendering and recalculations of the layout using JavaScript. 
	JavaScript can also block the rendering of html documents. When the browser encounters a script tag during rendering, it pauses to download and execute the script before continuing the rendering. This can be prevented using the async or defer keywords.
	Javascript can be used to handle user interactions, such as click or scrolls. Efficient event handling can enhance the perceived performance of a web page, making it feel more responsive. However, poorly optimized event listeners can lead to performance bottlenecks, especially if they trigger heavy computations or DOM manipulations. 
## Architecture
**JavaFX uses hardware accelerated graphics pipeline for the rendering, known as _Prism_**. What’s more, to fully accelerate the graphics usage, it leverages either software or hardware rendering mechanism, by internally using _DirectX_ and _OpenGL_.
**JavaFX has a platform dependent _Glass_ windowing toolkit layer to connect to the native operating system**. It uses the operating system’s event queue to schedule thread usage. Also, it asynchronously handles windows, events, timers.
The _Media_ and _Web_ engines enable media playback and HTML/CSS support.
Let’s see what the [main structure](https://docs.oracle.com/javafx/2/get_started/img/helloworld_scenegraph.png) of a JavaFX application looks like:

![helloworld scenegraph](https://www.baeldung.com/wp-content/uploads/2018/04/helloworld_scenegraph.png)

Here, we notice two main containers:
- **_Stage_ is the main container and the entry point of the application**. It represents the main window and passed as an argument of the _start()_ method.
- _Scene_ is a container for holding the UI elements, such as Image Views, Buttons, Grids, TextBoxes.
The _Scene_ can be replaced or switched to another _Scene_. This represents a graph of hierarchical objects, which is known as a _Scene_ Graph. Each element in that hierarchy is called a node. A single node has its ID, style, effects, event handlers, state.
Additionally, the _Scene_ also contains the layout containers, images, media.

## Threads:
JVM creates separate threads for running and rendering
- **Prism rendering thread:** renders scene graph separately
- **Application thread:** main thread of javafx app
- Javafx is has a single-threaded ui model hence long running tasks should be assigned to the background

## Lifecycle:
- **_init()_ - after app instance is created:** javafx api isn't ready so no creation of graphical components
- **_start_:** graphical components are created. Main thread starts here
- **_stop()_:** called before shutdown
- **_launch()_:** static method that starts the app

## FXML:
- markup language for creating interfaces
- provides an xml based structure
- separates teh views from the business logic
- to load .fxml file, we use FXMLLoader class, it results in teh object graph of the scene hierarchy
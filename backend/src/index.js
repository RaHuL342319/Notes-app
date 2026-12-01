require("dotenv").config(); // Loading envs first
const express = require("express");
const cors = require("cors");
const path = require("path");
const Note = require("./models/note");

const app = express();

app.use(express.json());
app.use(cors());

app.use(express.static(path.join(__dirname, "dist")));

app.get(/.*/, (request, response, next) => {
  if (request.path.startsWith("/api/")) {
    return next();
  }

  response.sendFile(path.join(__dirname, "dist", "index.html"));
});

// app.get("/", (request, response) => {
//   response.send("<h1>Hello World!</h1>");
// });

app.get("/api/notes", async (request, response) => {
  try {
    const notes = await Note.find({});
    response.json(notes);
  } catch (error) {
    console.log(error);
    response.status(500).end();
  }
});

app.get("/api/notes/:id", async (request, response) => {
  try {
    const id = request.params.id;
    const note = await Note.findById({ _id: id });

    if (note) {
      response.json(note);
    } else {
      response.status(404).end();
    }
  } catch (error) {
    console.log(error);
    next(error)
  }
});

app.delete("/api/notes/:id", async (request, response) => {
  try {
    const id = request.params.id;
    await Note.findByIdAndDelete({ _id: id });

    response.status(204).end();
  } catch (error) {
    response.status(500).end();
  }
});

app.post("/api/notes", async (request, response) => {
  try {
    const body = request.body;

    if (!body.content) {
      return response.status(400).json({
        error: "content missing",
      });
    }

    const note = {
      content: body.content,
      important: body.important || false,
    };

    const newNote = new Note(note);
    await newNote.save();

    console.log(newNote);
    response.json(newNote);
  } catch (error) {
    response.status(500).end();
  }
});

app.put('/api/notes/:id', (request, response, next) => {
  const { content, important } = request.body

  Note.findById(request.params.id)
    .then(note => {
      if (!note) {
        return response.status(404).end()
      }

      note.content = content
      note.important = important

      return note.save().then((updatedNote) => {
        response.json(updatedNote)
      })
    })
    .catch(error => next(error))
})

const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } 

  next(error)
}

// this has to be the last loaded middleware, also all the routes should be registered before this!
app.use(errorHandler);

const PORT = process.env.PORT | 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
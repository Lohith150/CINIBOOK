package com.cinebook.movie;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/movies")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:5173}")
public class MovieController {

    private final MovieRepository repository;

    public MovieController(MovieRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Movie> getAllMovies() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Movie getMovie(@PathVariable Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Movie not found"));
    }

    @GetMapping("/search")
    public List<Movie> searchMovies(@RequestParam String title) {
        return repository.findByTitleContainingIgnoreCase(title);
    }

    @PostMapping
    public Movie addMovie(@RequestBody Movie movie) {
        return repository.save(movie);
    }

    @PutMapping("/{id}")
    public Movie updateMovie(@PathVariable Long id, @RequestBody Movie updated) {
        Movie movie = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Movie not found"));

        movie.setTitle(updated.getTitle());
        movie.setGenre(updated.getGenre());
        movie.setDuration(updated.getDuration());
        movie.setLanguage(updated.getLanguage());
        movie.setRating(updated.getRating());
        movie.setDescription(updated.getDescription());
        movie.setPosterUrl(updated.getPosterUrl());
        movie.setPrice(updated.getPrice());

        return repository.save(movie);
    }

    @DeleteMapping("/{id}")
    public void deleteMovie(@PathVariable Long id) {
        repository.deleteById(id);
    }
}

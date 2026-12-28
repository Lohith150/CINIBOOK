package com.cinebook.showtime;

import com.cinebook.movie.MovieRepository;
import com.cinebook.cinema.CinemaRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/shows")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:5173}")
public class MovieShowController {

    private final MovieShowRepository showRepository;
    private final MovieRepository movieRepository;
    private final CinemaRepository cinemaRepository;

    public MovieShowController(
        MovieShowRepository showRepository,
        MovieRepository movieRepository,
        CinemaRepository cinemaRepository
    ) {
        this.showRepository = showRepository;
        this.movieRepository = movieRepository;
        this.cinemaRepository = cinemaRepository;
    }

    @GetMapping
    public List<MovieShow> getShows(
        @RequestParam Long cinemaId,
        @RequestParam Long movieId,
        @RequestParam LocalDate date
    ) {
        return showRepository.findByCinema_IdAndMovie_IdAndShowDate(
            cinemaId, movieId, date
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getShowById(@PathVariable Long id) {
        return showRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
    @PostMapping
    public ResponseEntity<?> addShow(@RequestBody MovieShow show) {

        if (show.getMovie() == null || show.getCinema() == null) {
            return ResponseEntity.badRequest().body("Movie and cinema are required.");
        }

        var movie = movieRepository.findById(show.getMovie().getId());
        var cinema = cinemaRepository.findById(show.getCinema().getId());

        if (movie.isEmpty() || cinema.isEmpty()) {
            return ResponseEntity.badRequest().body("Invalid movie or cinema ID.");
        }

        show.setMovie(movie.get());
        show.setCinema(cinema.get());

        return ResponseEntity.ok(showRepository.save(show));
    }

    @GetMapping("/all")
    public List<MovieShow> getAllShows() {
        return showRepository.findAll();
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateShow(
        @PathVariable Long id,
        @RequestBody MovieShow updated
    ) {
        var existing = showRepository.findById(id);

        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        if (updated.getMovie() == null || updated.getMovie().getId() == null ||
            updated.getCinema() == null || updated.getCinema().getId() == null) {
            return ResponseEntity.badRequest().body("Movie and cinema are required.");
        }

        var movie = movieRepository.findById(updated.getMovie().getId());
        var cinema = cinemaRepository.findById(updated.getCinema().getId());

        if (movie.isEmpty() || cinema.isEmpty()) {
            return ResponseEntity.badRequest().body("Invalid movie or cinema ID.");
        }

        MovieShow show = existing.get();
        show.setMovie(movie.get());
        show.setCinema(cinema.get());
        show.setShowDate(updated.getShowDate());
        show.setShowTime(updated.getShowTime());
        show.setScreenName(updated.getScreenName());
        show.setLanguage(updated.getLanguage());
        show.setFormat(updated.getFormat());
        show.setTicketPrice(updated.getTicketPrice());

        return ResponseEntity.ok(showRepository.save(show));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteShow(@PathVariable Long id) {
        if (!showRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        showRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
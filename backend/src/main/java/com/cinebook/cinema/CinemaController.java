package com.cinebook.cinema;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.List;

@RestController
@RequestMapping("/api/cinemas")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:5173}")
public class CinemaController {

    private final CinemaRepository repository;

    public CinemaController(CinemaRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Cinema> getAllCinemas() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Cinema> getCinema(@PathVariable Long id) {
        return repository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public List<Cinema> searchCinemas(@RequestParam String query) {
        return repository.findByNameContainingIgnoreCaseOrCityContainingIgnoreCase(
            query, query
        );
    }

    @PostMapping
    public Cinema addCinema(@RequestBody Cinema cinema) {
        return repository.save(cinema);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cinema> updateCinema(
        @PathVariable Long id,
        @RequestBody Cinema updatedCinema
    ) {
        return repository.findById(id).map(cinema -> {
            cinema.setName(updatedCinema.getName());
            cinema.setCity(updatedCinema.getCity());
            cinema.setAddress(updatedCinema.getAddress());
            cinema.setFacilities(updatedCinema.getFacilities());
            cinema.setDescription(updatedCinema.getDescription());
            cinema.setImageUrl(updatedCinema.getImageUrl());

            return ResponseEntity.ok(repository.save(cinema));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCinema(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}

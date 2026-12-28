package com.cinebook.cinema;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CinemaRepository extends JpaRepository<Cinema, Long> {

    List<Cinema> findByNameContainingIgnoreCaseOrCityContainingIgnoreCase(
        String name, String city
    );
}

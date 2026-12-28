package com.cinebook.showtime;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface MovieShowRepository extends JpaRepository<MovieShow, Long> {

    List<MovieShow> findByCinema_IdAndMovie_IdAndShowDate(
        Long cinemaId, Long movieId, LocalDate showDate
    );
}
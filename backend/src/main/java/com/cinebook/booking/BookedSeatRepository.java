package com.cinebook.booking;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookedSeatRepository extends JpaRepository<BookedSeat, Long> {
    List<BookedSeat> findByShowId(Long showId);
    List<BookedSeat> findByBooking_Id(Long bookingId);
}
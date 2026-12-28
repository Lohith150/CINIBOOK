package com.cinebook.booking;

import com.cinebook.showtime.MovieShow;
import com.cinebook.showtime.MovieShowRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataIntegrityViolationException;

import java.math.BigDecimal;
import java.util.*;
import java.util.regex.Pattern;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BookedSeatRepository seatRepository;
    private final MovieShowRepository showRepository;

    public BookingService(
        BookingRepository bookingRepository,
        BookedSeatRepository seatRepository,
        MovieShowRepository showRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.seatRepository = seatRepository;
        this.showRepository = showRepository;
    }

    @Transactional(readOnly = true)
    public List<String> getOccupiedSeats(Long showId) {
        if (!showRepository.existsById(showId)) {
            throw new IllegalArgumentException("Show not found.");
        }

        return seatRepository.findByShowId(showId)
            .stream()
            .map(BookedSeat::getSeatNumber)
            .toList();
    }

    @Transactional
    public Booking createBooking(
        Long showId,
        String customerName,
        String customerEmail,
        List<String> requestedSeats
    ) {
        if (customerName == null || customerName.isBlank()
            || customerEmail == null
            || !Pattern.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$", customerEmail)
            || requestedSeats == null
            || requestedSeats.isEmpty()
            || requestedSeats.size() > 10) {
            throw new IllegalArgumentException("Invalid customer details or seat selection.");
        }

        List<String> seats = requestedSeats.stream()
            .map(s -> s == null ? "" : s.trim().toUpperCase())
            .toList();

        if (seats.stream().anyMatch(s -> !s.matches("[A-H](10|[1-9])"))
            || new HashSet<>(seats).size() != seats.size()) {
            throw new IllegalArgumentException("Invalid or duplicate seat numbers.");
        }

        MovieShow show = showRepository.findById(showId)
            .orElseThrow(() -> new IllegalArgumentException("Show not found."));

        Set<String> occupied = new HashSet<>(getOccupiedSeats(showId));

        if (seats.stream().anyMatch(occupied::contains)) {
            throw new IllegalArgumentException("One or more selected seats are already booked.");
        }

        BigDecimal total = show.getTicketPrice()
            .multiply(BigDecimal.valueOf(seats.size()));

        Booking booking = new Booking();
        booking.setBookingReference(
            "CB" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase()
        );
        booking.setShow(show);
        booking.setCustomerName(customerName.trim());
        booking.setCustomerEmail(customerEmail.trim());
        booking.setTotalAmount(total);

        Booking savedBooking = bookingRepository.saveAndFlush(booking);

        try {
            for (String seatNumber : seats) {
                BookedSeat seat = new BookedSeat();
                seat.setBooking(savedBooking);
                seat.setShowId(showId);
                seat.setSeatNumber(seatNumber);
                seatRepository.save(seat);
            }

            seatRepository.flush();
        } catch (DataIntegrityViolationException exception) {
            throw new IllegalArgumentException(
                "A selected seat was just booked. Please refresh the seat layout and try again."
            );
        }

        return savedBooking;
    }

    @Transactional(readOnly = true)
    public Booking getBooking(String reference) {
        return bookingRepository.findByBookingReference(reference)
            .orElseThrow(() -> new IllegalArgumentException("Booking not found."));
    }

    @Transactional(readOnly = true)
    public List<String> getBookingSeats(Long bookingId) {
        return seatRepository.findByBooking_Id(bookingId)
            .stream()
            .map(BookedSeat::getSeatNumber)
            .toList();
    }
    @Transactional(readOnly = true)
    public List<Booking> getCustomerBookings(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Customer email is required.");
        }

        return bookingRepository
            .findByCustomerEmailIgnoreCaseOrderByBookingTimeDesc(email.trim());
    }
    @Transactional(readOnly = true)
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll(
            org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC,
                "bookingTime"
            )
        );
    }
}
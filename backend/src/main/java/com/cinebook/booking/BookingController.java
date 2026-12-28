package com.cinebook.booking;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:5173}")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    public record BookingRequest(
        Long showId,
        String customerName,
        String customerEmail,
        List<String> seats
    ) {}

    public record BookingResponse(
        String bookingReference,
        String customerName,
        String customerEmail,
        String movieTitle,
        String cinemaName,
        String showDate,
        String showTime,
        List<String> seats,
        BigDecimal totalAmount,
        String status
    ) {}

    @GetMapping("/shows/{showId}/seats")
    public ResponseEntity<?> getOccupiedSeats(@PathVariable Long showId) {
        try {
            return ResponseEntity.ok(
                Map.of("showId", showId, "occupiedSeats",
                    bookingService.getOccupiedSeats(showId))
            );
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest request) {
        try {
            if (request.showId() == null) {
                return ResponseEntity.badRequest()
                    .body(Map.of("message", "Show ID is required."));
            }

            Booking booking = bookingService.createBooking(
                request.showId(),
                request.customerName(),
                request.customerEmail(),
                request.seats()
            );

            return ResponseEntity.ok(toResponse(booking));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/customer")
    public ResponseEntity<?> getCustomerBookings(@RequestParam String email) {
        try {
            List<BookingResponse> bookings = bookingService
                .getCustomerBookings(email)
                .stream()
                .map(this::toResponse)
                .toList();

            return ResponseEntity.ok(bookings);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
        }
    }
    @GetMapping("/{reference}")
    public ResponseEntity<?> getBooking(@PathVariable String reference) {
        try {
            return ResponseEntity.ok(
                toResponse(bookingService.getBooking(reference))
            );
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound()
                .build();
        }
    }


    @GetMapping("/admin/all")
    public ResponseEntity<List<BookingResponse>> getAllBookings() {
        List<BookingResponse> bookings = bookingService.getAllBookings()
            .stream()
            .map(this::toResponse)
            .toList();

        return ResponseEntity.ok(bookings);
    }

    @GetMapping("/admin/stats")
    public ResponseEntity<?> getAdminStats() {
        List<Booking> bookings = bookingService.getAllBookings();

        long confirmed = bookings.stream()
            .filter(b -> "CONFIRMED".equalsIgnoreCase(b.getStatus()))
            .count();

        long cancelled = bookings.stream()
            .filter(b -> "CANCELLED".equalsIgnoreCase(b.getStatus()))
            .count();

        BigDecimal revenue = bookings.stream()
            .filter(b -> "CONFIRMED".equalsIgnoreCase(b.getStatus()))
            .map(Booking::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return ResponseEntity.ok(Map.of(
            "totalBookings", bookings.size(),
            "confirmedBookings", confirmed,
            "cancelledBookings", cancelled,
            "totalRevenue", revenue
        ));
    }

    private BookingResponse toResponse(Booking booking) {
        List<String> seats = bookingService.getBookingSeats(booking.getId());

        return new BookingResponse(
            booking.getBookingReference(),
            booking.getCustomerName(),
            booking.getCustomerEmail(),
            booking.getShow().getMovie().getTitle(),
            booking.getShow().getCinema().getName(),
            booking.getShow().getShowDate().toString(),
            booking.getShow().getShowTime().toString(),
            seats,
            booking.getTotalAmount(),
            booking.getStatus()
        );
    }
}
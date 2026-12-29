import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, NavLink, useParams, useNavigate } from 'react-router-dom'
import {
  Film, Search, MapPin, Ticket, User, Menu, X, ChevronRight,
  Play, Star, Clock, CalendarDays, Armchair, CreditCard,
  Clapperboard, LayoutDashboard, CheckCircle2, ArrowRight
} from 'lucide-react'
import './index.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const ADMIN_AUTH_KEY = "cinebookAdminAuth";

async function apiFetch(url, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = sessionStorage.getItem(ADMIN_AUTH_KEY);

  if (token && typeof url === "string" && url.startsWith(API_BASE)) {
    headers.set("Authorization", `Basic ${token}`);
  }

  return window.fetch(url, {
    ...options,
    headers
  });
}

const movies = [
  { id: '1', title: 'Dune: Part Two', genre: 'SCI-FI Â· ADVENTURE', rating: '8.8', duration: '2h 46m', color: 'dune', description: 'Journey beyond the known universe. A legendary cinematic experience awaits.', image: 'photo-1446776811953-b23d57bd21aa' },
  { id: '2', title: 'The Dark Knight', genre: 'ACTION Â· THRILLER', rating: '9.0', duration: '2h 32m', color: 'knight', description: 'Every hero has a journey. Every city has a darkness.', image: 'photo-1519608487953-e999c86e7455' },
  { id: '3', title: 'Interstellar', genre: 'SCI-FI Â· DRAMA', rating: '8.7', duration: '2h 49m', color: 'space', description: 'Love is the one thing that transcends time and space.', image: 'photo-1462331940025-496dfbfc7564' },
  { id: '4', title: 'Oppenheimer', genre: 'DRAMA Â· HISTORY', rating: '8.5', duration: '3h 00m', color: 'fire', description: 'The world forever changed in a single moment.', image: 'photo-1519608487953-e999c86e7455' },
]

const posterUrl = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`


function formatDuration(minutes) {
  const value = Number(minutes);
  if (!Number.isFinite(value) || value <= 0) return "Runtime unavailable";
  const hours = Math.floor(value / 60);
  const mins = value % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

function useMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(API_BASE + "/api/movies")
      .then(response => {
        if (!response.ok) throw new Error("Unable to load movies.");
        return response.json();
      })
      .then(data => setMovies(Array.isArray(data) ? data : []))
      .catch(() => setError("Unable to load movies. Please try again later."))
      .finally(() => setLoading(false));
  }, []);

  return { movies, loading, error };
}
function Header() {
  const [open, setOpen] = useState(false)
  const links = [['Home', '/'], ['Explore', '/movies'], ['Cinemas', '/cinemas'], ['My Bookings', '/my-bookings']]
  return <header className="header">
    <Link to="/" className="brand"><span className="brand-icon"><Film size={21}/></span>CINE<span>BOOK</span><small>YOUR CINEMA, REIMAGINED</small></Link>
    <nav className={open ? 'nav nav-open' : 'nav'}>
      {links.map(([name, path]) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)}>{name}</NavLink>)}
    </nav>
    <div className="header-actions">
      <Link to="/profile" className="profile-link"><User size={17}/> <span>Sign in</span></Link>
      <button className="mobile-menu" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    </div>
  </header>
}

function MovieCard({ movie }) {
  return <Link to={`/movies/${movie.id}`} className="movie-card">
    <div className="poster-wrap">
      {movie.posterUrl ? <img src={movie.posterUrl} alt={movie.title}/> : <div className="poster-placeholder">{movie.title}</div>}
      <span className="rating"><Star size={13} fill="currentColor"/> {movie.rating}</span>
      <span className="poster-play"><Play fill="currentColor"/></span>
    </div>
    <div className="movie-info">
      <h3>{movie.title}</h3>
      <p>{movie.genre}</p>
      <div className="movie-meta"><span><Clock size={13}/> {formatDuration(movie.duration)}</span><span>2D Â· IMAX</span></div>
    </div>
  </Link>
}

function Home() {
  const { movies, loading, error } = useMovies();
  return <main>
    <section className="hero">
      <div className="hero-image"></div>
      <div className="hero-content">
        <span className="eyebrow"><span className="live-dot"></span> THE BIG SCREEN EXPERIENCE</span>
        <h1>Movies are better<br/>when <em>experienced.</em></h1>
        <p>Discover stories worth watching. Find your seats.<br/>Make every movie night unforgettable.</p>
        <div className="hero-buttons">
          <Link className="btn-primary" to="/movies">Explore movies <ArrowRight size={17}/></Link>
          <Link className="btn-ghost" to="/cinemas"><MapPin size={16}/> Find cinemas</Link>
        </div>
        <div className="hero-note"><span>01 / 04</span><div></div> CURATED FOR CINEMA LOVERS</div>
      </div>
      <div className="hero-side-label">CINEMA IS AN EXPERIENCE â€” NOT JUST A SCREEN</div>
    </section>
    <section className="section">
      <div className="section-heading"><div><span className="eyebrow">NOW SHOWING</span><h2>Stories on the <em>big screen.</em></h2></div><Link to="/movies" className="text-link">View all movies <ChevronRight size={17}/></Link></div>
      <div className="movie-grid">{movies.map(m => <MovieCard key={m.id} movie={m}/>)}</div>
    </section>
    <section className="experience">
      <div><span className="eyebrow">THE CINEBOOK DIFFERENCE</span><h2>Your night out.<br/><em>Made effortless.</em></h2></div>
      <div className="experience-points">
        <div><Ticket/><span><b>Instant booking</b><small>Your tickets, just a tap away.</small></span></div>
        <div><Armchair/><span><b>Your seat, your choice</b><small>Pick the perfect view.</small></span></div>
        <div><CreditCard/><span><b>Easy checkout</b><small>Simple and secure payments.</small></span></div>
      </div>
    </section>
  </main>
}

function Explore() {
  const { movies, loading, error } = useMovies();
  const [query, setQuery] = useState('');
  const filtered = movies.filter(m => (m.title || '').trim().toLowerCase().includes(query.trim().toLowerCase()));
  return <PageShell eyebrow="THE MOVIE COLLECTION" title={<>Find your next <em>favourite.</em></>} subtitle="Explore films, discover new worlds, and choose your next big-screen experience.">
    <div className="search-box"><Search/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search movies..."/></div>
    {loading && <p className="empty">Loading movies...</p>}
    {error && <p className="empty">{error}</p>}
    {!loading && !error && <div className="movie-grid">{filtered.map(m => <MovieCard key={m.id} movie={m}/>)}</div>}
    {!loading && !error && filtered.length === 0 && <p className="empty">No movies found. Try another title.</p>}
  </PageShell>;
}

function MovieDetails() {
  const { movies, loading, error } = useMovies();
  const { id } = useParams()
  const movie = movies.find(m => String(m.id) === String(id));
  if (loading) return <PageShell eyebrow="MOVIE DETAILS" title="Loading movie...">Please wait.</PageShell>;
  if (error) return <PageShell eyebrow="MOVIE DETAILS" title="Unable to load movie">{error}</PageShell>;
  if (!movie) return <PageShell eyebrow="MOVIE DETAILS" title="Movie not found">This movie is not available.</PageShell>;
  return <PageShell eyebrow="MOVIE DETAILS" title={<>{movie.title}</>} subtitle={movie.description}>
    <div className="detail-layout">{movie.posterUrl && <img className="detail-poster" src={movie.posterUrl} alt={movie.title}/>}<div className="detail-content">
      <span className="rating detail-rating"><Star size={14} fill="currentColor"/> {movie.rating} / 10</span>
      <h2>{movie.title}</h2><p>{movie.genre}</p><p><Clock size={15}/> {formatDuration(movie.duration)}</p>
      <p className="detail-description">{movie.description}</p>
      <Link className="btn-primary" to={`/shows?movieId=${movie.id}`}>Book tickets <ArrowRight size={17}/></Link>
    </div></div>
  </PageShell>
}

function Cinemas() {
  const [cinemas, setCinemas] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiFetch(API_BASE + '/api/cinemas')
      .then(response => {
        if (!response.ok) throw new Error('Unable to load cinemas')
        return response.json()
      })
      .then(data => setCinemas(data))
      .catch(() => setError('Could not connect to the cinema server.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = cinemas.filter(cinema =>
    `${cinema.name} ${cinema.city}`.toLowerCase().includes(query.toLowerCase())
  )

  return <PageShell
    eyebrow="OUR CINEMA NETWORK"
    title={<>Find your perfect <em>screen.</em></>}
    subtitle="Discover exceptional cinema experiences and choose where your next movie night begins."
  >
    <div className="cinema-search">
      <Search size={20}/>
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search cinemas or cities..."
      />
    </div>

    {loading && <p className="empty">Loading cinemas...</p>}
    {error && <p className="empty">{error}</p>}

    {!loading && !error && filtered.length > 0 &&
      <div className="cinema-grid">
        {filtered.map(cinema =>
          <Link to={`/cinemas/${cinema.id}`} className="cinema-card" key={cinema.id}>
            <div className="cinema-image-wrap">
              <img src={cinema.imageUrl} alt={cinema.name}/>
              <span className="cinema-location">
                <MapPin size={14}/> {cinema.city}
              </span>
            </div>
            <div className="cinema-card-info">
              <span className="eyebrow">CINEBOOK CINEMA</span>
              <h2>{cinema.name}</h2>
              <p>{cinema.address}</p>
              <div className="cinema-facilities">{cinema.facilities}</div>
              <span className="cinema-explore">
                Explore cinema <ArrowRight size={16}/>
              </span>
            </div>
          </Link>
        )}
      </div>
    }

    {!loading && !error && filtered.length === 0 &&
      <p className="empty">No cinemas found.</p>
    }
  </PageShell>
}

function CinemaDetails() {
  const { id } = useParams()
  const [cinema, setCinema] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiFetch(`${API_BASE}/api/cinemas/${id}`)
      .then(response => {
        if (!response.ok) throw new Error('Cinema not found')
        return response.json()
      })
      .then(data => setCinema(data))
      .catch(() => setError('Cinema not found or server unavailable.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <PageShell eyebrow="CINEMA DETAILS" title={<>Loading...</>}/>
  }

  if (error || !cinema) {
    return <PageShell eyebrow="CINEMA DETAILS" title={<>Cinema unavailable.</>} subtitle={error}>
      <Link to="/cinemas" className="btn-primary">Back to cinemas</Link>
    </PageShell>
  }

  return <PageShell
    eyebrow="DISCOVER YOUR CINEMA"
    title={<>{cinema.name}</>}
    subtitle={cinema.description}
  >
    <div className="cinema-detail">
      <img src={cinema.imageUrl} alt={cinema.name}/>
      <div className="cinema-detail-info">
        <span className="eyebrow">LOCATION</span>
        <h2><MapPin size={20}/> {cinema.city}</h2>
        <p>{cinema.address}</p>

        <span className="eyebrow">FACILITIES & AMENITIES</span>
        <div className="cinema-amenities">
          {cinema.facilities.split(',').map((facility, index) =>
            <span key={index}>{facility.trim()}</span>
          )}
        </div>

        <Link to="/shows" className="btn-primary">
          Explore showtimes <ArrowRight size={17}/>
        </Link>
      </div>
    </div>
    <Link to="/cinemas" className="text-link cinema-back">
      Back to all cinemas <ChevronRight size={17}/>
    </Link>
  </PageShell>
}
function Shows() {
  const [movies, setMovies] = useState([]);
  const [cinemas, setCinemas] = useState([]);
  const [movieId, setMovieId] = useState(() => new URLSearchParams(window.location.search).get("movieId") || "");
  const [cinemaId, setCinemaId] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  });
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const dateOptions = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const value = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    return {
      value,
      day: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-IN", { weekday: "short" }),
      label: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })
    };
  });

  useEffect(() => {
    Promise.all([
      apiFetch(API_BASE + "/api/movies").then(r => r.json()),
      apiFetch(API_BASE + "/api/cinemas").then(r => r.json())
    ])
      .then(([movieData, cinemaData]) => {
        setMovies(movieData);
        setCinemas(cinemaData);
      })
      .catch(() => setError("Unable to load movies and cinemas."));
  }, []);

  useEffect(() => {
    if (!movieId || !cinemaId || !date) {
      setShows([]);
      return;
    }

    setLoading(true);
    setError("");

    apiFetch(`${API_BASE}/api/shows?cinemaId=${cinemaId}&movieId=${movieId}&date=${date}`)
      .then(r => {
        if (!r.ok) throw new Error("Could not load showtimes");
        return r.json();
      })
      .then(data => setShows(data))
      .catch(() => setError("Unable to load showtimes."))
      .finally(() => setLoading(false));
  }, [movieId, cinemaId, date]);

  return (
    <main className="page-container">
      <section className="page-heading">
        <span className="eyebrow">PLAN YOUR MOVIE NIGHT</span>
        <h1>Find Your <span>Showtime.</span></h1>
        <p>Choose your movie, cinema and date with one click.</p>
      </section>

      <section className="choice-section">
        <div className="choice-heading">
          <span className="eyebrow">01 — YOUR MOVIE</span>
          <h2>Select a movie</h2>
        </div>
        <div className="movie-choice-grid">
          {movies.filter(movie => !movieId || String(movie.id) === String(movieId)).map(movie => (
            <button
              type="button"
              key={movie.id}
              className={`movie-choice ${String(movieId) === String(movie.id) ? "active" : ""}`}
              onClick={() => setMovieId(String(movie.id))}
            >
              <img src={movie.posterUrl} alt={movie.title}
                onError={e => { e.currentTarget.style.visibility = "hidden"; }} />
              <span className="movie-choice-info">
                <strong>{movie.title}</strong>
                <small>{movie.genre} · {formatDuration(movie.duration)} min</small>
                <span className="choice-action">
                  {String(movieId) === String(movie.id) ? "✓ Selected" : "Choose movie"}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="choice-section">
        <div className="choice-heading">
          <span className="eyebrow">02 — YOUR CINEMA</span>
          <h2>Select a cinema</h2>
        </div>
        <div className="cinema-choice-grid">
          {cinemas.map(cinema => (
            <button
              type="button"
              key={cinema.id}
              className={`cinema-choice ${String(cinemaId) === String(cinema.id) ? "active" : ""}`}
              onClick={() => setCinemaId(String(cinema.id))}
            >
              <span className="cinema-choice-icon">⌖</span>
              <span>
                <strong>{cinema.name}</strong>
                <small>{cinema.city}</small>
              </span>
              <span className="choice-check">
                {String(cinemaId) === String(cinema.id) ? "✓" : "→"}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="choice-section">
        <div className="choice-heading">
          <span className="eyebrow">03 — YOUR DATE</span>
          <h2>Choose a date</h2>
        </div>
        <div className="date-choice-grid">
          {dateOptions.map(item => (
            <button
              type="button"
              key={item.value}
              className={`date-choice ${date === item.value ? "active" : ""}`}
              onClick={() => setDate(item.value)}
            >
              <small>{item.day}</small>
              <strong>{item.label}</strong>
            </button>
          ))}
        </div>
      </section>

      <section className="show-results">
        <span className="eyebrow">YOUR SCREENING OPTIONS</span>
        <h2>Available Showtimes</h2>

        {!movieId || !cinemaId ? (
          <p>Select a movie and cinema above to see available showtimes.</p>
        ) : loading ? (
          <p>Loading showtimes...</p>
        ) : error ? (
          <p className="show-error">{error}</p>
        ) : shows.length === 0 ? (
          <p>No shows available for this selection and date.</p>
        ) : (
          <div className="show-grid">
            {shows.map(show => (
              <article className="show-card" key={show.id}>
                <span>{show.screenName}</span>
                <h3>{String(show.showTime).slice(0, 5)}</h3>
                <p>{show.language} · {show.format}</p>
                <strong>₹{show.ticketPrice}</strong>
                <Link to={`/booking/seats/${show.id}`} className="show-book-button">
                  Book Seats →
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
function Seats() {
  const { showId } = useParams();
  const [show, setShow] = useState(null);
  const [selected, setSelected] = useState([]);
  const [occupied, setOccupied] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const price = Number(show?.ticketPrice || 0);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiFetch(`${API_BASE}/api/shows/${showId}`),
      apiFetch(`${API_BASE}/api/bookings/shows/${showId}/seats`)
    ])
      .then(async ([showResponse, seatsResponse]) => {
        if (!showResponse.ok || !seatsResponse.ok) {
          throw new Error("Unable to load show or seat availability.");
        }
        const showData = await showResponse.json();
        const seatsData = await seatsResponse.json();
        setShow(showData);
        setOccupied(seatsData.occupiedSeats || []);
        setSelected([]);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [showId]);

  const toggleSeat = seat => {
    if (occupied.includes(seat)) return;
    setSelected(current =>
      current.includes(seat)
        ? current.filter(item => item !== seat)
        : [...current, seat]
    );
  };

  if (loading) return <PageShell eyebrow="LOADING" title={<>Preparing your <em>seats.</em></>} subtitle="Please wait..." />;
  if (error) return <PageShell eyebrow="BOOKING ERROR" title={<>Show unavailable.</>} subtitle={error}><Link className="btn-primary" to="/shows">Back to shows</Link></PageShell>;

  return (
    <PageShell
      eyebrow="STEP 1 OF 3 · SELECT SEATS"
      title={<>Choose your <em>view.</em></>}
      subtitle={`${show.movie?.title || "Movie"} · ${show.cinema?.name || "Cinema"} · ${String(show.showTime).slice(0, 5)}`}
    >
      <div className="seat-panel">
        <div className="screen"><span>SCREEN THIS WAY</span></div>
        <div className="seat-grid">
          {rows.map(row => (
            <div className="seat-row" key={row}>
              <span className="seat-row-label">{row}</span>
              {Array.from({ length: 10 }, (_, index) => {
                const seatName = `${row}${index + 1}`;
                const isOccupied = occupied.includes(seatName);
                const isSelected = selected.includes(seatName);
                return (
                  <button
                    key={seatName}
                    disabled={isOccupied}
                    onClick={() => toggleSeat(seatName)}
                    className={`seat ${isOccupied ? "occupied" : ""} ${isSelected ? "selected" : ""}`}
                    title={isOccupied ? `${seatName} - Booked` : seatName}
                  >
                    {index + 1}
                  </button>
                );
              })}
              <span className="seat-row-label">{row}</span>
            </div>
          ))}
        </div>
        <div className="seat-legend">
          <span><i className="seat-sample"></i> Available</span>
          <span><i className="seat-sample selected"></i> Selected</span>
          <span><i className="seat-sample occupied"></i> Occupied</span>
        </div>
      </div>
      <div className="booking-bottom">
        <div>
          <strong>{selected.length} seats selected</strong>
          <p>{selected.length ? selected.join(", ") : "Choose your seats"}</p>
          <h3>₹{(selected.length * price).toFixed(2)}</h3>
        </div>
        <Link
          className={`btn-primary ${!selected.length ? "disabled" : ""}`}
          onClick={event => {
            if (!selected.length) event.preventDefault();
          }}
          to={`/booking/checkout?showId=${showId}&seats=${selected.join(",")}`}
        >
          Continue <ArrowRight size={16}/>
        </Link>
      </div>
    </PageShell>
  );
}
function Checkout() {
  const params = new URLSearchParams(window.location.search);
  const showId = params.get("showId");
  const seats = (params.get("seats") || "").split(",").filter(Boolean);

  const [show, setShow] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!showId || seats.length === 0) {
      setError("Booking details are missing. Please select your seats again.");
      return;
    }

    apiFetch(`${API_BASE}/api/shows/${showId}`)
      .then(r => {
        if (!r.ok) throw new Error("Show unavailable");
        return r.json();
      })
      .then(setShow)
      .catch(() => setError("Unable to load booking details."));
  }, [showId]);

  if (error) {
    return <PageShell eyebrow="CHECKOUT" title={<>Booking <em>details.</em></>} subtitle={error}>
      <Link className="btn-primary" to="/shows">Choose another show</Link>
    </PageShell>;
  }

  if (!show) {
    return <PageShell eyebrow="CHECKOUT" title={<>Loading your <em>booking.</em></>} subtitle="Please wait..."/>;
  }

  const total = seats.length * Number(show.ticketPrice);

  return (
    <PageShell eyebrow="STEP 2 OF 3 · CHECKOUT"
      title={<>Almost time for <em>the show.</em></>}
      subtitle="Review your booking before continuing.">

      <div className="checkout-card">
        <h3>Booking summary</h3>
        <p>{show.movie?.title} · {show.cinema?.name}</p>
        <p>{show.showDate} · {String(show.showTime).slice(0, 5)}</p>
        <p>{show.screenName} · {show.format} · {show.language}</p>

        <div className="checkout-total">
          <span>Selected seats</span>
          <b>{seats.join(", ")}</b>
        </div>

        <div className="checkout-total">
          <span>{seats.length} × ₹{show.ticketPrice}</span>
          <b>₹{total.toFixed(2)}</b>
        </div>

        <div className="checkout-total">
          <span>Total amount</span>
          <b>₹{total.toFixed(2)}</b>
        </div>

        <Link className="btn-primary"
          to={`/payment?showId=${showId}&seats=${encodeURIComponent(seats.join(","))}`}>
          Continue to payment <ArrowRight size={16}/>
        </Link>
      </div>
    </PageShell>
  );
}
function Payment() {
  const params = new URLSearchParams(window.location.search);
  const showId = params.get("showId");
  const seats = (params.get("seats") || "").split(",").filter(Boolean);

  const [show, setShow] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!showId || seats.length === 0) {
      setError("Payment details are missing.");
      return;
    }

    apiFetch(`${API_BASE}/api/shows/${showId}`)
      .then(response => {
        if (!response.ok) throw new Error("Show unavailable");
        return response.json();
      })
      .then(setShow)
      .catch(() => setError("Unable to load payment details."));
  }, [showId]);

  const total = seats.length * Number(show?.ticketPrice || 0);

  const completePayment = async () => {
    if (!customerName.trim() || !customerEmail.trim()) {
      setError("Please enter your name and email.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const response = await apiFetch(API_BASE + "/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          showId: Number(showId),
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          seats
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed. Please try again.");
      }

      window.location.href =
        `/booking/confirmation/${encodeURIComponent(data.bookingReference)}`;
    } catch (err) {
      setError(err.message || "Unable to complete booking.");
      setSubmitting(false);
    }
  };

  if (error && !show) {
    return (
      <PageShell eyebrow="PAYMENT" title={<>Payment <em>unavailable.</em></>} subtitle={error}>
        <Link className="btn-primary" to="/shows">Back to shows</Link>
      </PageShell>
    );
  }

  if (!show) {
    return <PageShell eyebrow="PAYMENT" title={<>Preparing <em>payment.</em></>} subtitle="Please wait..." />;
  }

  return (
    <PageShell
      eyebrow="STEP 3 OF 3 · PAYMENT"
      title={<>One last step to <em>movie magic.</em></>}
      subtitle="Demo checkout. No real money will be charged."
    >
      <div className="checkout-card">
        <h3>Booking details</h3>
        <p>{show.movie?.title} · {show.cinema?.name}</p>
        <p>Seats: {seats.join(", ")}</p>
        <p>Showtime: {String(show.showTime).slice(0, 5)}</p>

        <label htmlFor="customerName">Your name</label>
        <input
          id="customerName"
          type="text"
          placeholder="Enter your full name"
          value={customerName}
          onChange={event => setCustomerName(event.target.value)}
        />

        <label htmlFor="customerEmail">Email address</label>
        <input
          id="customerEmail"
          type="email"
          placeholder="Enter your email"
          value={customerEmail}
          onChange={event => setCustomerEmail(event.target.value)}
        />

        <div className="payment-amount">₹{total.toFixed(2)}</div>

        {error && <p className="show-error">{error}</p>}

        <button
          className="btn-primary"
          onClick={completePayment}
          disabled={submitting}
        >
          {submitting ? "Processing booking..." : `Pay ₹${total.toFixed(2)} (simulation)`}
          {!submitting && <ArrowRight size={16}/>}
        </button>

        <small className="secure-note">
          Demo only · No real payment is processed
        </small>
      </div>
    </PageShell>
  );
}

function Confirmation() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`${API_BASE}/api/bookings/${encodeURIComponent(id)}`)
      .then(async response => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Booking not found.");
        }
        return data;
      })
      .then(setBooking)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <PageShell
      eyebrow="BOOKING CONFIRMATION"
      title={<>Lights. Camera.<br/><em>You're in.</em></>}
      subtitle="Your booking details are retrieved from CineBook."
    >
      <div className="confirmation">
        {loading ? (
          <p>Loading your booking...</p>
        ) : error ? (
          <>
            <h2>Unable to load booking</h2>
            <p>{error}</p>
          </>
        ) : (
          <>
            <CheckCircle2 size={52}/>
            <h2>Booking successful!</h2>
            <p>Reference: <b>{booking.bookingReference}</b></p>
            <h3>{booking.movieTitle}</h3>
            <p>{booking.cinemaName}</p>
            <p>{booking.showDate} · {String(booking.showTime).slice(0, 5)}</p>
            <p>Customer: {booking.customerName}</p>
            <p>Email: {booking.customerEmail}</p>
            <p>Seats: {booking.seats?.join(", ")}</p>
            <p>Total: ₹{Number(booking.totalAmount).toFixed(2)}</p>
            <p>Status: <b>{booking.status}</b></p>
            <div className="fake-qr">CINE<br/>BOOK</div>
            <small>Demo payment · No actual payment was processed.</small>
            <Link className="btn-primary" to="/shows">Book another movie</Link>
          </>
        )}
      </div>
    </PageShell>
  );
}
function Bookings() {
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchBookings = async () => {
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(true);

    try {
      const response = await apiFetch(
        `${API_BASE}/api/bookings/customer?email=${encodeURIComponent(email.trim())}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to retrieve bookings.");
      }

      setBookings(data);
    } catch (err) {
      setError(err.message || "Unable to connect to the booking server.");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      eyebrow="YOUR CINEMA JOURNEY"
      title={<>Your <em>bookings.</em></>}
      subtitle="Find all your movie reservations in one place."
    >
      <div className="checkout-card">
        <h3>Find your bookings</h3>
        <label htmlFor="bookingEmail">Email address</label>
        <input
          id="bookingEmail"
          type="email"
          placeholder="Enter the email used during booking"
          value={email}
          onChange={event => setEmail(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter") searchBookings();
          }}
        />
        <button
          className="btn-primary"
          onClick={searchBookings}
          disabled={loading}
        >
          {loading ? "Searching..." : "Find my bookings"}
        </button>
        {error && <p className="show-error">{error}</p>}
      </div>

      {searched && !loading && !error && bookings.length === 0 && (
        <div className="cinema-card">
          <div>
            <h3>No bookings found</h3>
            <p>No reservations were found for this email address.</p>
          </div>
        </div>
      )}

      {bookings.map(booking => (
        <div className="cinema-card" key={booking.bookingReference}>
          <Ticket size={28}/>
          <div>
            <h3>{booking.movieTitle}</h3>
            <p>{booking.cinemaName}</p>
            <p>{booking.showDate} · {String(booking.showTime).slice(0, 5)}</p>
            <p>Seats: {booking.seats?.join(", ")}</p>
            <p>Amount: ₹{Number(booking.totalAmount).toFixed(2)}</p>
            <small>Reference: {booking.bookingReference}</small>
          </div>
          <span className="status">{booking.status}</span>
        </div>
      ))}
    </PageShell>
  );
}
function ManageMovies() {
  const emptyMovie = {
    title: "",
    genre: "",
    duration: "",
    language: "English",
    rating: "",
    description: "",
    posterUrl: "",
    price: ""
  };

  const [movies, setMovies] = useState([]);
  const [form, setForm] = useState(emptyMovie);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadMovies = async () => {
    try {
      setError("");
      const response = await apiFetch(API_BASE + "/api/movies");
      if (!response.ok) throw new Error("Unable to load movies.");
      setMovies(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovies();
  }, []);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const resetForm = () => {
    setForm(emptyMovie);
    setEditingId(null);
    setMessage("");
  };

  const editMovie = (movie) => {
    setEditingId(movie.id);
    setForm({
      title: movie.title || "",
      genre: movie.genre || "",
      duration: movie.duration ?? "",
      language: movie.language || "English",
      rating: movie.rating ?? "",
      description: movie.description || "",
      posterUrl: movie.posterUrl || "",
      price: movie.price ?? ""
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveMovie = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const movieData = {
        ...form,
        duration: Number(form.duration),
        rating: Number(form.rating),
        price: Number(form.price)
      };

      const response = await apiFetch(
        editingId
          ? `${API_BASE}/api/movies/${editingId}`
          : API_BASE + "/api/movies",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(movieData)
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Unable to save movie.");
      }

      setMessage(editingId ? "Movie updated successfully." : "Movie added successfully.");
      resetForm();
      await loadMovies();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const deleteMovie = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}"?`)) return;

    try {
      setError("");
      setMessage("");

      const response = await apiFetch(
        `${API_BASE}/api/movies/${movie.id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Unable to delete movie. It may be linked to existing shows.");
      }

      setMessage(`${movie.title} deleted successfully.`);
      await loadMovies();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredMovies = movies.filter(movie =>
    movie.title?.toLowerCase().includes(search.toLowerCase()) ||
    movie.genre?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageShell
      eyebrow="CINEBOOK CONTROL ROOM"
      title={<>Manage <em>movies.</em></>}
      subtitle="Add, update and manage your cinema catalogue."
    >
      <div className="admin-dashboard">
        <div className="admin-dashboard-heading">
          <div>
            <h2>Movie catalogue</h2>
            <p>{movies.length} movies currently available.</p>
          </div>
          <Link className="btn-primary" to="/admin">Back to dashboard</Link>
        </div>

        <form className="checkout-card admin-movie-form" onSubmit={saveMovie}>
          <h2>{editingId ? "Edit movie" : "Add a new movie"}</h2>

          <div className="admin-form-grid">
            <label>
              Movie title
              <input name="title" value={form.title} onChange={handleChange} required />
            </label>

            <label>
              Genre
              <input name="genre" value={form.genre} onChange={handleChange} required />
            </label>

            <label>
              Duration (minutes)
              <input name="duration" type="number" min="1" value={form.duration} onChange={handleChange} required />
            </label>

            <label>
              Language
              <input name="language" value={form.language} onChange={handleChange} required />
            </label>

            <label>
              Rating
              <input name="rating" type="number" min="0" max="10" step="0.1" value={form.rating} onChange={handleChange} required />
            </label>

            <label>
              Ticket price (₹)
              <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required />
            </label>

            <label className="admin-form-full">
              Poster image URL
              <input name="posterUrl" type="url" value={form.posterUrl} onChange={handleChange} placeholder="https://..." />
            </label>

            <label className="admin-form-full">
              Movie description
              <textarea name="description" rows="4" value={form.description} onChange={handleChange} />
            </label>
          </div>

          {error && <p className="show-error">{error}</p>}
          {message && <p className="admin-success">{message}</p>}

          <div className="admin-form-actions">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update movie" : "Add movie"}
            </button>

            {editingId && (
              <button className="admin-cancel-button" type="button" onClick={resetForm}>
                Cancel editing
              </button>
            )}
          </div>
        </form>

        <div className="admin-section-heading">
          <div>
            <h2>All movies</h2>
            <p>Search and manage your catalogue.</p>
          </div>
        </div>

        <input
          className="admin-movie-search"
          placeholder="Search by movie title or genre..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        {loading ? (
          <p>Loading movies...</p>
        ) : filteredMovies.length === 0 ? (
          <p>No movies found.</p>
        ) : (
          <div className="admin-movie-grid">
            {filteredMovies.map(movie => (
              <div className="admin-movie-card" key={movie.id}>
                {movie.posterUrl && (
                  <img src={movie.posterUrl} alt={movie.title} />
                )}
                <div className="admin-movie-info">
                  <h3>{movie.title}</h3>
                  <p>{movie.genre} · {movie.language}</p>
                  <p>{formatDuration(movie.duration)} min · Rating {movie.rating}/10</p>
                  <strong>₹{Number(movie.price).toFixed(2)}</strong>

                  <div className="admin-form-actions">
                    <button type="button" className="btn-primary" onClick={() => editMovie(movie)}>
                      Edit
                    </button>
                    <button type="button" className="admin-delete-button" onClick={() => deleteMovie(movie)}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
function ManageCinemas() {
  const emptyCinema = {
    name: "",
    city: "",
    address: "",
    facilities: "",
    description: "",
    imageUrl: ""
  };

  const [cinemas, setCinemas] = useState([]);
  const [form, setForm] = useState(emptyCinema);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCinemas = async () => {
    try {
      setError("");
      const response = await apiFetch(API_BASE + "/api/cinemas");
      if (!response.ok) throw new Error("Unable to load cinemas.");
      setCinemas(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCinemas();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const resetForm = () => {
    setForm(emptyCinema);
    setEditingId(null);
  };

  const editCinema = (cinema) => {
    setEditingId(cinema.id);
    setForm({
      name: cinema.name || "",
      city: cinema.city || "",
      address: cinema.address || "",
      facilities: cinema.facilities || "",
      description: cinema.description || "",
      imageUrl: cinema.imageUrl || ""
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveCinema = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await apiFetch(
        editingId
          ? `${API_BASE}/api/cinemas/${editingId}`
          : API_BASE + "/api/cinemas",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form)
        }
      );

      if (!response.ok) {
        throw new Error("Unable to save cinema.");
      }

      setMessage(editingId ? "Cinema updated successfully." : "Cinema added successfully.");
      resetForm();
      await loadCinemas();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteCinema = async (cinema) => {
    if (!window.confirm(`Delete ${cinema.name}?`)) return;

    try {
      setError("");
      setMessage("");

      const response = await apiFetch(
        `${API_BASE}/api/cinemas/${cinema.id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Unable to delete cinema. It may be linked to existing showtimes.");
      }

      setMessage("Cinema deleted successfully.");
      await loadCinemas();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredCinemas = cinemas.filter(cinema =>
    `${cinema.name} ${cinema.city} ${cinema.address}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <PageShell
      eyebrow="CINEBOOK CONTROL ROOM"
      title={<>Manage <em>cinemas.</em></>}
      subtitle="Manage cinema locations and facilities."
    >
      <div className="admin-dashboard">

        <div className="admin-dashboard-heading">
          <div>
            <h2>Cinema management</h2>
            <p>{cinemas.length} cinema locations registered.</p>
          </div>
          <Link className="btn-primary" to="/admin">Back to dashboard</Link>
        </div>

        <form className="checkout-card admin-movie-form" onSubmit={saveCinema}>
          <h2>{editingId ? "Edit cinema" : "Add a new cinema"}</h2>

          <div className="admin-form-grid">
            <label>
              Cinema name
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>

            <label>
              City
              <input name="city" value={form.city} onChange={handleChange} required />
            </label>

            <label className="admin-form-full">
              Full address
              <input name="address" value={form.address} onChange={handleChange} required />
            </label>

            <label className="admin-form-full">
              Facilities
              <input
                name="facilities"
                value={form.facilities}
                onChange={handleChange}
                placeholder="4K Projection, Dolby Atmos, Parking"
              />
            </label>

            <label className="admin-form-full">
              Cinema image URL
              <input
                name="imageUrl"
                type="url"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://..."
              />
            </label>

            <label className="admin-form-full">
              Description
              <textarea
                name="description"
                rows="4"
                value={form.description}
                onChange={handleChange}
              />
            </label>
          </div>

          {error && <p className="show-error">{error}</p>}
          {message && <p className="admin-success">{message}</p>}

          <div className="admin-form-actions">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update cinema" : "Add cinema"}
            </button>

            {editingId && (
              <button className="admin-cancel-button" type="button" onClick={resetForm}>
                Cancel editing
              </button>
            )}
          </div>
        </form>

        <div className="admin-section-heading">
          <div>
            <h2>Registered cinemas</h2>
            <p>Search and manage cinema locations.</p>
          </div>
        </div>

        <input
          className="admin-movie-search"
          placeholder="Search cinema name, city or address..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        {loading ? (
          <p>Loading cinemas...</p>
        ) : filteredCinemas.length === 0 ? (
          <p>No cinemas found.</p>
        ) : (
          <div className="admin-movie-grid">
            {filteredCinemas.map(cinema => (
              <div className="admin-movie-card" key={cinema.id}>
                {cinema.imageUrl && (
                  <img src={cinema.imageUrl} alt={cinema.name} />
                )}

                <div className="admin-movie-info">
                  <h3>{cinema.name}</h3>
                  <p>{cinema.city}</p>
                  <p>{cinema.address}</p>
                  <p>{cinema.facilities}</p>

                  <div className="admin-form-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => editCinema(cinema)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="admin-delete-button"
                      onClick={() => deleteCinema(cinema)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
function ManageShowtimes() {
  const emptyForm = {
    movieId: "",
    cinemaId: "",
    showDate: "",
    showTime: "",
    screenName: "",
    language: "English",
    format: "2D",
    ticketPrice: ""
  };

  const [shows, setShows] = useState([]);
  const [movies, setMovies] = useState([]);
  const [cinemas, setCinemas] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      setError("");
      const [showResponse, movieResponse, cinemaResponse] = await Promise.all([
        apiFetch(API_BASE + "/api/shows/all"),
        apiFetch(API_BASE + "/api/movies"),
        apiFetch(API_BASE + "/api/cinemas")
      ]);

      if (!showResponse.ok || !movieResponse.ok || !cinemaResponse.ok) {
        throw new Error("Unable to load showtime data. Check that the backend is running.");
      }

      const [showData, movieData, cinemaData] = await Promise.all([
        showResponse.json(),
        movieResponse.json(),
        cinemaResponse.json()
      ]);

      setShows(showData);
      setMovies(movieData);
      setCinemas(cinemaData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const editShow = (show) => {
    setEditingId(show.id);
    setForm({
      movieId: String(show.movie?.id || ""),
      cinemaId: String(show.cinema?.id || ""),
      showDate: show.showDate || "",
      showTime: show.showTime?.slice(0, 5) || "",
      screenName: show.screenName || "",
      language: show.language || "English",
      format: show.format || "2D",
      ticketPrice: show.ticketPrice ?? ""
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveShow = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        movie: { id: Number(form.movieId) },
        cinema: { id: Number(form.cinemaId) },
        showDate: form.showDate,
        showTime: form.showTime,
        screenName: form.screenName,
        language: form.language,
        format: form.format,
        ticketPrice: Number(form.ticketPrice)
      };

      const response = await apiFetch(
        editingId
          ? `${API_BASE}/api/shows/${editingId}`
          : API_BASE + "/api/shows",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
        const details = await response.text();
        throw new Error(details || "Unable to save showtime.");
      }

      setMessage(editingId ? "Showtime updated successfully." : "Showtime added successfully.");
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteShow = async (show) => {
    const movieName = show.movie?.title || "this movie";
    if (!window.confirm(`Delete the ${movieName} showtime on ${show.showDate}?`)) return;

    try {
      setError("");
      setMessage("");

      const response = await apiFetch(
        `${API_BASE}/api/shows/${show.id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const details = await response.text();
        throw new Error(details || "Unable to delete showtime. It may be linked to existing bookings.");
      }

      setMessage("Showtime deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredShows = shows.filter(show => {
    const searchText = [
      show.movie?.title,
      show.cinema?.name,
      show.cinema?.city,
      show.showDate,
      show.screenName,
      show.language,
      show.format
    ].join(" ").toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  return (
    <PageShell
      eyebrow="CINEBOOK CONTROL ROOM"
      title={<>Manage <em>showtimes.</em></>}
      subtitle="Schedule movies, screens, dates and ticket prices."
    >
      <div className="admin-dashboard">
        <div className="admin-dashboard-heading">
          <div>
            <h2>Showtime management</h2>
            <p>{shows.length} showtimes registered.</p>
          </div>
          <Link className="btn-primary" to="/admin">Back to dashboard</Link>
        </div>

        <form className="checkout-card admin-movie-form" onSubmit={saveShow}>
          <h2>{editingId ? "Edit showtime" : "Add a new showtime"}</h2>

          <div className="admin-form-grid">
            <label>
              Select movie
              <select name="movieId" value={form.movieId} onChange={handleChange} required>
                <option value="">Choose a movie</option>
                {movies.map(movie => (
                  <option key={movie.id} value={movie.id}>{movie.title}</option>
                ))}
              </select>
            </label>

            <label>
              Select cinema
              <select name="cinemaId" value={form.cinemaId} onChange={handleChange} required>
                <option value="">Choose a cinema</option>
                {cinemas.map(cinema => (
                  <option key={cinema.id} value={cinema.id}>
                    {cinema.name} — {cinema.city}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Show date
              <input type="date" name="showDate" value={form.showDate} onChange={handleChange} required />
            </label>

            <label>
              Show time
              <input type="time" name="showTime" value={form.showTime} onChange={handleChange} required />
            </label>

            <label>
              Screen name
              <input name="screenName" value={form.screenName} onChange={handleChange} placeholder="Screen 1" required />
            </label>

            <label>
              Language
              <select name="language" value={form.language} onChange={handleChange}>
                <option>English</option>
                <option>Telugu</option>
                <option>Hindi</option>
                <option>Tamil</option>
                <option>Malayalam</option>
                <option>Kannada</option>
              </select>
            </label>

            <label>
              Format
              <select name="format" value={form.format} onChange={handleChange}>
                <option>2D</option>
                <option>3D</option>
                <option>IMAX</option>
                <option>4DX</option>
              </select>
            </label>

            <label>
              Ticket price (₹)
              <input type="number" name="ticketPrice" min="1" step="0.01" value={form.ticketPrice} onChange={handleChange} placeholder="160" required />
            </label>
          </div>

          {error && <p className="show-error">{error}</p>}
          {message && <p className="admin-success">{message}</p>}

          <div className="admin-form-actions">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update showtime" : "Add showtime"}
            </button>

            {editingId && (
              <button className="admin-cancel-button" type="button" onClick={resetForm}>
                Cancel editing
              </button>
            )}
          </div>
        </form>

        <div className="admin-section-heading">
          <div>
            <h2>Registered showtimes</h2>
            <p>Search and manage movie schedules.</p>
          </div>
        </div>

        <input
          className="admin-movie-search"
          placeholder="Search movie, cinema, date or screen..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        {loading ? (
          <p>Loading showtimes...</p>
        ) : filteredShows.length === 0 ? (
          <p>No showtimes found.</p>
        ) : (
          <div className="admin-movie-grid">
            {filteredShows.map(show => (
              <div className="admin-movie-card" key={show.id}>
                <div className="admin-movie-info">
                  <h3>{show.movie?.title || "Unknown movie"}</h3>
                  <p>{show.cinema?.name || "Unknown cinema"}</p>
                  <p>{show.cinema?.city || ""}</p>
                  <p><strong>Date:</strong> {show.showDate}</p>
                  <p><strong>Time:</strong> {show.showTime?.slice(0, 5)}</p>
                  <p><strong>Screen:</strong> {show.screenName || "Not specified"}</p>
                  <p><strong>Language:</strong> {show.language} · {show.format}</p>
                  <p><strong>Ticket:</strong> ₹{show.ticketPrice}</p>

                  <div className="admin-form-actions">
                    <button type="button" className="btn-primary" onClick={() => editShow(show)}>
                      Edit
                    </button>
                    <button type="button" className="admin-delete-button" onClick={() => deleteShow(show)}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const loadBookings = async () => {
    try {
      setError("");
      const response = await apiFetch(API_BASE + "/api/bookings/admin/all");
      if (!response.ok) throw new Error("Unable to load bookings.");
      setBookings(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const filteredBookings = bookings.filter(booking => {
    const text = [
      booking.bookingReference,
      booking.customerName,
      booking.customerEmail,
      booking.movieTitle,
      booking.cinemaName
    ].join(" ").toLowerCase();

    const matchesSearch = text.includes(search.toLowerCase());
    const matchesStatus = status === "ALL" || booking.status === status;

    return matchesSearch && matchesStatus;
  });

  const confirmed = bookings.filter(b => b.status === "CONFIRMED").length;
  const cancelled = bookings.filter(b => b.status === "CANCELLED").length;

  return (
    <PageShell
      eyebrow="CINEBOOK CONTROL ROOM"
      title={<>Manage <em>bookings.</em></>}
      subtitle="Monitor customer reservations and booking details."
    >
      <div className="admin-dashboard">

        <div className="admin-dashboard-heading">
          <div>
            <h2>Booking management</h2>
            <p>{bookings.length} total customer bookings.</p>
          </div>
          <Link className="btn-primary" to="/admin">Back to dashboard</Link>
        </div>

        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <span>Total bookings</span>
            <strong>{bookings.length}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Confirmed</span>
            <strong>{confirmed}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Cancelled</span>
            <strong>{cancelled}</strong>
          </div>
        </div>

        <div className="admin-section-heading">
          <div>
            <h2>Customer reservations</h2>
            <p>Search and inspect booking records.</p>
          </div>
        </div>

        <div className="admin-booking-filters">
          <input
            className="admin-movie-search"
            placeholder="Search customer, reference, movie or email..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

          <select value={status} onChange={event => setStatus(event.target.value)}>
            <option value="ALL">All statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <button type="button" className="admin-cancel-button" onClick={loadBookings}>
            Refresh
          </button>
        </div>

        {error && <p className="show-error">{error}</p>}

        {loading ? (
          <p>Loading bookings...</p>
        ) : filteredBookings.length === 0 ? (
          <p>No bookings found.</p>
        ) : (
          <div className="admin-booking-list">
            {filteredBookings.map(booking => (
              <div className="admin-booking-card" key={booking.bookingReference}>
                <div className="admin-booking-main">
                  <div>
                    <h3>{booking.movieTitle}</h3>
                    <p>{booking.cinemaName}</p>
                    <p>{booking.customerName}</p>
                    <p className="admin-booking-reference">
                      {booking.bookingReference}
                    </p>
                  </div>

                  <div className="admin-booking-side">
                    <strong>₹{Number(booking.totalAmount || 0).toFixed(2)}</strong>
                    <span className={booking.status === "CONFIRMED" ? "admin-booking-status confirmed" : "admin-booking-status cancelled"}>
                      {booking.status}
                    </span>
                    <button
                      type="button"
                      className="admin-cancel-button"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      View details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedBooking && (
          <div className="admin-booking-overlay" onClick={() => setSelectedBooking(null)}>
            <div className="admin-booking-modal" onClick={event => event.stopPropagation()}>
              <button
                type="button"
                className="admin-booking-close"
                onClick={() => setSelectedBooking(null)}
              >
                ×
              </button>

              <h2>Booking details</h2>
              <p><strong>Reference:</strong> {selectedBooking.bookingReference}</p>
              <p><strong>Customer:</strong> {selectedBooking.customerName}</p>
              <p><strong>Email:</strong> {selectedBooking.customerEmail}</p>
              <p><strong>Movie:</strong> {selectedBooking.movieTitle}</p>
              <p><strong>Cinema:</strong> {selectedBooking.cinemaName}</p>
              <p><strong>Date:</strong> {selectedBooking.showDate}</p>
              <p><strong>Time:</strong> {selectedBooking.showTime}</p>
              <p><strong>Seats:</strong> {Array.isArray(selectedBooking.seats) ? selectedBooking.seats.join(", ") : selectedBooking.seats}</p>
              <p><strong>Amount:</strong> ₹{Number(selectedBooking.totalAmount || 0).toFixed(2)}</p>
              <p><strong>Status:</strong> {selectedBooking.status}</p>
            </div>
          </div>
        )}

      </div>
    </PageShell>
  );
}
function Analytics() {
  const [stats, setStats] = useState({
    totalBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    totalRevenue: 0
  });
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    try {
      setError("");
      const [statsResponse, bookingsResponse] = await Promise.all([
        apiFetch(API_BASE + "/api/bookings/admin/stats"),
        apiFetch(API_BASE + "/api/bookings/admin/all")
      ]);

      if (!statsResponse.ok || !bookingsResponse.ok) {
        throw new Error("Unable to load analytics data.");
      }

      setStats(await statsResponse.json());
      setBookings(await bookingsResponse.json());
    } catch (err) {
      setError(err.message || "Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const confirmed = bookings.filter(b => b.status === "CONFIRMED");
  const averageBooking = confirmed.length
    ? Number(stats.totalRevenue) / confirmed.length
    : 0;

  const movieCounts = bookings.reduce((result, booking) => {
    const movie = booking.movieTitle || "Unknown movie";
    result[movie] = (result[movie] || 0) + 1;
    return result;
  }, {});

  const popularMovies = Object.entries(movieCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const maxMovieCount = Math.max(1, ...popularMovies.map(item => item[1]));

  return (
    <PageShell
      eyebrow="CINEBOOK CONTROL ROOM"
      title={<>Analytics <em>& reports.</em></>}
      subtitle="Understand your booking activity and revenue."
    >
      <div className="admin-dashboard">
        <div className="admin-dashboard-heading">
          <div>
            <h2>Performance overview</h2>
            <p>Statistics calculated from your current booking records.</p>
          </div>
          <button className="btn-primary" onClick={loadAnalytics} disabled={loading}>
            {loading ? "Loading..." : "Refresh reports"}
          </button>
        </div>

        {error && <p className="show-error">{error}</p>}

        {loading ? (
          <p>Loading analytics...</p>
        ) : (
          <>
            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <div className="admin-stat-icon"><Ticket size={23}/></div>
                <p>Total bookings</p>
                <h2>{stats.totalBookings}</h2>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-icon"><CheckCircle2 size={23}/></div>
                <p>Confirmed bookings</p>
                <h2>{stats.confirmedBookings}</h2>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-icon"><LayoutDashboard size={23}/></div>
                <p>Cancelled bookings</p>
                <h2>{stats.cancelledBookings}</h2>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-icon"><ArrowRight size={23}/></div>
                <p>Confirmed revenue</p>
                <h2>₹{Number(stats.totalRevenue).toLocaleString("en-IN")}</h2>
              </div>
            </div>

            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <p>Average confirmed booking</p>
                <h2>₹{averageBooking.toFixed(2)}</h2>
              </div>
              <div className="admin-stat-card">
                <p>Confirmation rate</p>
                <h2>
                  {bookings.length
                    ? `${((confirmed.length / bookings.length) * 100).toFixed(1)}%`
                    : "0%"}
                </h2>
              </div>
            </div>

            <div className="admin-section-heading">
              <div>
                <h2>Most booked movies</h2>
                <p>Ranked by the number of recorded bookings.</p>
              </div>
            </div>

            <div className="admin-table-wrapper analytics-movie-list">
              {popularMovies.length === 0 ? (
                <p>No movie booking data available yet.</p>
              ) : popularMovies.map(([movie, count]) => (
                <div className="analytics-movie-row" key={movie}>
                  <div className="analytics-movie-info">
                    <strong>{movie}</strong>
                    <span>{count} booking{count === 1 ? "" : "s"}</span>
                  </div>
                  <div className="analytics-bar">
                    <div style={{ width: `${(count / maxMovieCount) * 100}%` }}></div>
                  </div>
                </div>
              ))}
            </div>

            <p className="analytics-note">
              Revenue includes confirmed bookings only. These reports use all
              currently available booking records; they do not represent
              historical monthly trends.
            </p>
          </>
        )}
      </div>
    </PageShell>
  );
}
function Profile() {
  return <PageShell eyebrow="YOUR ACCOUNT" title={<>Welcome to your <em>front row.</em></>} subtitle="Sign-in and account settings will be connected to the backend later."><div className="checkout-card"><User size={30}/><h3>Your CineBook account</h3><p>Account registration and login are coming in the next development stage.</p><Link className="btn-primary" to="/">Back to home</Link></div></PageShell>
}

function Admin() {
  const [stats, setStats] = useState({
    totalBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    totalRevenue: 0
  });

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setError("");

      const [statsResponse, bookingsResponse] = await Promise.all([
        apiFetch(API_BASE + "/api/bookings/admin/stats"),
        apiFetch(API_BASE + "/api/bookings/admin/all")
      ]);

      if (!statsResponse.ok || !bookingsResponse.ok) {
        throw new Error("Unable to load dashboard data.");
      }

      const statsData = await statsResponse.json();
      const bookingsData = await bookingsResponse.json();

      setStats(statsData);
      setBookings(bookingsData);
    } catch (err) {
      setError(err.message || "Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Total Bookings",
      value: stats.totalBookings,
      icon: Ticket
    },
    {
      title: "Confirmed",
      value: stats.confirmedBookings,
      icon: CheckCircle2
    },
    {
      title: "Cancelled",
      value: stats.cancelledBookings,
      icon: LayoutDashboard
    },
    {
      title: "Total Revenue",
      value: `₹${Number(stats.totalRevenue).toLocaleString("en-IN")}`,
      icon: ArrowRight
    }
  ];

  return (
    <PageShell
      eyebrow="CINEBOOK CONTROL ROOM"
      title={<>Admin <em>dashboard.</em></>}
      subtitle="Manage your cinema operations from one place."
    >
      <div className="admin-dashboard">

        <div className="admin-dashboard-heading">
          <div>
            <h2>Overview</h2>
            <p>Live booking information from CineBook.</p>
          </div>

          <button
            className="btn-primary"
            onClick={loadDashboard}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh data"}
          </button>
        </div>

        {error && <p className="show-error">{error}</p>}

        <div className="admin-stats-grid">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div className="admin-stat-card" key={card.title}>
                <div className="admin-stat-icon">
                  <Icon size={23}/>
                </div>
                <p>{card.title}</p>
                <h2>{card.value}</h2>
              </div>
            );
          })}
        </div>

        <div className="admin-section-heading">
          <div>
            <h2>Recent bookings</h2>
            <p>Customer reservations and ticket information.</p>
          </div>
          <span>{bookings.length} records</span>
        </div>

        <div className="admin-table-wrapper">
          {loading ? (
            <p>Loading booking records...</p>
          ) : bookings.length === 0 ? (
            <p>No bookings available yet.</p>
          ) : (
            <table className="admin-booking-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Movie</th>
                  <th>Cinema</th>
                  <th>Seats</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.bookingReference}>
                    <td>{booking.bookingReference}</td>
                    <td>
                      <strong>{booking.customerName}</strong>
                      <small>{booking.customerEmail}</small>
                    </td>
                    <td>{booking.movieTitle}</td>
                    <td>{booking.cinemaName}</td>
                    <td>{booking.seats?.join(", ")}</td>
                    <td>₹{Number(booking.totalAmount).toFixed(2)}</td>
                    <td>
                      <span className="admin-status">
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="admin-management-grid">
          <Link to="/admin/movies" className="admin-management-card">
            <LayoutDashboard/>
            <h3>Manage Movies</h3>
            <p>Add, edit and remove movies.</p>
            <ArrowRight/>
          </Link>

          <Link to="/admin/cinemas" className="admin-management-card">
            <LayoutDashboard/>
            <h3>Manage Cinemas</h3>
            <p>Control cinema locations.</p>
            <ArrowRight/>
          </Link>

          <Link to="/admin/shows" className="admin-management-card">
            <LayoutDashboard/>
            <h3>Manage Showtimes</h3>
            <p>Create and update schedules.</p>
            <ArrowRight/>
          </Link>

          <Link to="/admin/bookings" className="admin-management-card">
            <Ticket/>
            <h3>Manage Bookings</h3>
            <p>View customer reservations.</p>
            <ArrowRight/>
          </Link>

          <Link to="/admin/bookings" className="admin-management-card">
            <Ticket/>
            <h3>Manage Bookings</h3>
            <p>View and track customer reservations.</p>
            <ArrowRight/>
          </Link>

          <Link to="/admin/analytics" className="admin-management-card">
            <LayoutDashboard/>
            <h3>Analytics & Reports</h3>
            <p>Review booking and revenue statistics.</p>
            <ArrowRight/>
          </Link>
        </div>

      </div>
    </PageShell>
  );
}

function AdminGate({ children }) {
  const navigate = useNavigate();

  const [authenticated, setAuthenticated] = useState(
    () => Boolean(sessionStorage.getItem(ADMIN_AUTH_KEY))
  );
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = btoa(`${username}:${password}`);

      const response = await window.fetch(
        API_BASE + "/api/bookings/admin/stats",
        {
          headers: { Authorization: `Basic ${token}` }
        }
      );

      if (response.status === 401 || response.status === 403) {
        throw new Error("Incorrect admin username or password.");
      }

      if (!response.ok) {
        throw new Error("Unable to verify admin login.");
      }

      sessionStorage.setItem(ADMIN_AUTH_KEY, token);
      setAuthenticated(true);
      setPassword("");
    } catch (err) {
      setError(err.message || "Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    setAuthenticated(false);
    setPassword("");
    navigate("/admin");
  };

  if (!authenticated) {
    return (
      <main className="inner-page">
        <div className="page-heading">
          <span className="eyebrow">CINEBOOK CONTROL ROOM</span>
          <h1>Admin <em>login.</em></h1>
          <p>Sign in to manage your cinema platform.</p>
        </div>

        <form
          onSubmit={login}
          style={{
            maxWidth: "430px",
            margin: "30px auto",
            padding: "30px",
            border: "1px solid var(--border, #333)",
            borderRadius: "14px"
          }}
        >
          <label style={{ display: "block", marginBottom: "8px" }}>
            Admin username
          </label>

          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
            style={{
              width: "100%",
              padding: "13px",
              marginBottom: "20px",
              boxSizing: "border-box"
            }}
          />

          <label style={{ display: "block", marginBottom: "8px" }}>
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            style={{
              width: "100%",
              padding: "13px",
              marginBottom: "20px",
              boxSizing: "border-box"
            }}
          />

          {error && (
            <p role="alert" style={{ color: "#e05252" }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{ width: "100%", cursor: "pointer" }}
          >
            {loading ? "Verifying..." : "Sign in to Admin"}
          </button>

          <p style={{ marginTop: "18px", fontSize: "13px", opacity: 0.7 }}>
            Authorized administrators only.
          </p>
        </form>
      </main>
    );
  }

  return (
    <>
      <div style={{
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: "15px",
        padding: "12px 5%",
        borderBottom: "1px solid var(--border, #333)"
      }}>
        <span style={{ fontSize: "13px" }}>Admin session active</span>
        <button
          type="button"
          onClick={logout}
          className="btn-primary"
          style={{ cursor: "pointer" }}
        >
          Logout
        </button>
      </div>
      {children}
    </>
  );
}
function PageShell({eyebrow,title,subtitle,children}) {
  return <main className="inner-page"><div className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>{children}</main>
}

function Footer() {
  return <footer><Link to="/" className="brand">CINE<span>BOOK</span></Link><p>Stories worth watching. Experiences worth remembering.</p><div><Link to="/admin">Admin</Link><span>Â© 2026 CineBook</span></div></footer>
}

function App() {
  return <BrowserRouter><Header/><Routes>
    <Route path="/" element={<Home/>}/><Route path="/movies" element={<Explore/>}/><Route path="/movies/:id" element={<MovieDetails/>}/>
    <Route path="/cinemas" element={<Cinemas/>}/>
        <Route path="/cinemas/:id" element={<CinemaDetails />} /><Route path="/shows" element={<Shows/>}/><Route path="/booking/seats/:showId" element={<Seats/>}/>
    <Route path="/booking/checkout" element={<Checkout/>}/><Route path="/payment" element={<Payment/>}/><Route path="/booking/confirmation/:id" element={<Confirmation/>}/>
    <Route path="/my-bookings" element={<Bookings/>}/><Route path="/profile" element={<Profile/>}/><Route path="/admin/movies" element={<AdminGate><ManageMovies/></AdminGate>}/>
    <Route path="/admin/cinemas" element={<AdminGate><ManageCinemas/></AdminGate>}/>
    <Route path="/admin/shows" element={<AdminGate><ManageShowtimes/></AdminGate>}/>
    <Route path="/admin/bookings" element={<AdminGate><ManageBookings/></AdminGate>}/>
    <Route path="/admin/analytics" element={<AdminGate><Analytics/></AdminGate>}/>
    <Route path="/admin" element={<AdminGate><Admin/></AdminGate>}/>
    <Route path="*" element={<PageShell eyebrow="NOT FOUND" title={<>This scene isn't <em>in the script.</em></>} subtitle="The page you're looking for doesn't exist."><Link className="btn-primary" to="/">Return home</Link></PageShell>}/>
  </Routes><Footer/></BrowserRouter>
}

export default App

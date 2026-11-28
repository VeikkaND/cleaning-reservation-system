import { useEffect, useMemo, useState } from 'react'
import AssignmentQueue from './components/AssignmentQueue'
import JanitorsAndOrders from './components/JanitorsAndOrders'
import NewReservation from './components/NewReservation'
import { calculateJanitorHours, defaultJanitors } from './reservations'
import type { Janitor, Reservation, ReservationError } from './types'

const storageKey = 'cleaning-reservations'
const janitorsStorageKey = 'cleaning-janitors'

function App() {
  // load reservations from storage
  const [reservations, setReservations] = useState<Reservation[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      const data = saved ? JSON.parse(saved) : []
      return Array.isArray(data) ? data : []
    } catch {
      return []
    }
  })
  const [error, setError] = useState<ReservationError | null>(null)

  const [janitorRoster] = useState<Janitor[]>(() => {
    try {
      const saved = localStorage.getItem(janitorsStorageKey)
      const data = saved ? JSON.parse(saved) : null
      return Array.isArray(data) ? data : defaultJanitors
    } catch {
      return defaultJanitors
    }
  })
  const janitors = useMemo(() => calculateJanitorHours(janitorRoster, reservations), [janitorRoster, reservations])

  // Reservations are the source for current hours, so the saved totals can be rebuilt on reload.
  useEffect(() => {
    try {
      localStorage.setItem(janitorsStorageKey, JSON.stringify(janitors))
    } catch (cause) {
      console.error('Siivoojien tietoja ei voitu tallentaa tähän selaimeen.', cause)
    }
  }, [janitors])

  // save reservations to localStorage
  function saveReservations(next: Reservation[], target: string) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setReservations(next)
      setError(null)
      return true
    } catch {
      setError({ target, message: 'Varauksia ei voitu tallentaa tähän selaimeen.' })
      return false
    }
  }

  const panelProps = { reservations, janitors, error, saveReservations }

  return (
    <main>
      <header>
        <h1>Siivousvaraukset</h1>
      </header>

      <div className="workspace">
        <div className="dashboard-main">
          <AssignmentQueue {...panelProps} setError={setError} />
          <NewReservation {...panelProps} setError={setError} />
        </div>
        <JanitorsAndOrders {...panelProps} />
      </div>
    </main>
  )
}

export default App

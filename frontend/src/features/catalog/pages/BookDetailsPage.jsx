import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { getBookById } from '../catalog.api.js'
import CopyList from '../components/CopyList.jsx'

const BookDetailsPage = () => {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const data = await getBookById(id)
        setBook(data)
      } catch (error) {
        console.error('Error fetching book details:', error)
        setBook(null)
      } finally {
        setLoading(false)
      }
    }
    fetchBook()
  }, [id])

  return (
    <div>
      {loading ? (
        <p>טוען פרטי ספר...</p>
      ) : book ? (
        <>
          <h1>{book.title}</h1>
          <p>{book.author}</p>
          <p>{book.description}</p>
          <CopyList bookId={id} />
        </>
      ) : (
        <p>ספר לא קיים</p>
      )}
    </div>
  )
}

export default BookDetailsPage
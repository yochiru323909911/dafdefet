import { useState, useEffect } from "react"
import { getMyBooks } from "../myBooks.api"

const MyBooksPage = () => {
  const [myBooks, setMyBooks] = useState([]);

  useEffect(() => {
    let isCurrent = true;

    getMyBooks()
      .then((data) => {
        if (isCurrent) {
          setMyBooks(data);
        }
      })
      .catch((error) => {
        console.error('Error fetching my books:', error);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <>
      <div>MyBooksPage</div>
      <ul>
        {myBooks.map((copy) => (
          <li key={copy._id}>
            <p>Title: {copy.book?.title}</p>
            <p>Author: {copy.book?.author}</p>
            <p>Category: {copy.book?.category?.name || 'לא צוינה'}</p>
            <p>Genre: {copy.book?.genre?.name || 'לא צוינה'}</p>
          </li>
        ))}
      </ul>
    </>
  )
}

export default MyBooksPage
import { getDate } from './getTime'

function GetDate() {
  return (
    <p className="font-Roboto text-xs uppercase tracking-widest text-steel">
      {getDate()}
    </p>
  )
}

export default GetDate

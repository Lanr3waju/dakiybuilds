import { getDate } from './getTime'

function GetDate() {
  return (
    <p className="font-Mono text-xs uppercase tracking-widest text-steel">
      {getDate()}
    </p>
  )
}

export default GetDate

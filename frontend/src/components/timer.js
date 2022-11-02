export default function timer(timestamp) {
    let timeholder = timestamp;
    const days = Math.floor(timeholder / 60 / 60 / 24);
    timeholder -= days * 60 * 60 * 24;
    const hours = Math.floor(timeholder / 60 / 60);
    timeholder -= hours * 60 * 60;
    const minutes = Math.floor(timeholder / 60);
    const seconds = Math.floor(timestamp % 60);
    const data = {
        days: days < 10 ? '0' + days : days,
        hours: hours < 10 ? '0' + hours : hours,
        minutes: minutes < 10 ? '0' + minutes : minutes,
        seconds: seconds < 10 ? '0' + seconds : seconds
    }
    return ({ days: data.days, hours: data.hours, minutes: data.minutes, seconds: data.seconds })
}
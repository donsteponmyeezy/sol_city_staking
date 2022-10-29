export default function timer(timestamp) {
    let timeholder = timestamp;
    const days = Math.floor(timeholder / 60 / 60 / 24);
    timeholder -= days * 60 * 60 * 24;
    const hours = Math.floor(timeholder / 60 / 60);
    timeholder -= hours * 60 * 60;
    const minutes = Math.floor(timeholder / 60);
    const seconds = Math.floor(timestamp % 60);
    return ({ days: days, hours: hours, minutes: minutes, seconds: seconds })
}
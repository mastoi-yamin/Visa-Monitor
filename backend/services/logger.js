module.exports = function (io, message) {
  io.emit("log", {
    time: new Date(),

    message,
  });
};

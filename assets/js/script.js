document.addEventListener("DOMContentLoaded", function () {
  Fancybox.bind("[data-fancybox]", {
    Toolbar: {
      display: {
        left: ["infobar"],
        middle: [
          "reset",
          "zoomIn",
          "zoomOut",
          "toggle1to1",
          "rotateCCW",
          "rotateCW",
          "flipX",
          "flipY",
        ],
        right: ["download", "thumbs", "close"],
      },
    },
  });
  console.log("Fancybox initialized");
});

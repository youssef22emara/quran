// يجعل صفحة المصحف تقرأ نص السور المحفوظ داخل التطبيق بدل الإنترنت
(function () {
  var original = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var m = url.match(/^https:\/\/api\.quran\.com\/api\/v4\/quran\/verses\/uthmani\?chapter_number=(\d+)/);
    return m ? original('/vendor/quran/' + Number(m[1]) + '.json') : original(input, init);
  };
})();

'use strict';

const { Tags } = require('../build/Release/ctags.node');
const es = require('event-stream');

// Chevron symbols-view:
//   findTags(tagsFile, symbol, callback)  — 3-arg form, options omitted
//   createReadStream(tagsFilePath)
exports.findTags = function findTags(tagsFilePath, tag, options, callback) {
  if (typeof tagsFilePath !== 'string') {
    throw new TypeError('tagsFilePath must be a string');
  }
  if (typeof tag !== 'string') {
    throw new TypeError('tag must be a string');
  }
  if (typeof options === 'function') {
    callback = options;
    options = null;
  }
  const { partialMatch, caseInsensitive } = options || {};
  const tagsWrapper = new Tags(tagsFilePath);
  tagsWrapper.findTags(tag, partialMatch, caseInsensitive, (error, tags) => {
    tagsWrapper.end();
    if (typeof callback === 'function') callback(error, tags);
  });
};

exports.createReadStream = function createReadStream(tagsFilePath, options) {
  options = options || {};
  if (typeof tagsFilePath !== 'string') {
    throw new TypeError('tagsFilePath must be a string');
  }
  let chunkSize = options.chunkSize;
  if (typeof chunkSize !== 'number') chunkSize = 100;
  const tagsWrapper = new Tags(tagsFilePath);
  return es.readable(function (count, callback) {
    if (!tagsWrapper.exists()) {
      return callback(new Error('Tags file could not be opened: ' + tagsFilePath));
    }
    tagsWrapper.getTags(chunkSize, (error, tags) => {
      if (error || tags.length === 0) tagsWrapper.end();
      callback(error, tags);
      if (error || tags.length === 0) this.emit('end');
    });
  });
};

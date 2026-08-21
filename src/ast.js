/*
  Copyright (C) 2013 Yusuke Suzuki <utatane.tea@gmail.com>

  Redistribution and use in source and binary forms, with or without
  modification, are permitted provided that the following conditions are met:

    * Redistributions of source code must retain the above copyright
      notice, this list of conditions and the following disclaimer.
    * Redistributions in binary form must reproduce the above copyright
      notice, this list of conditions and the following disclaimer in the
      documentation and/or other materials provided with the distribution.

  THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS 'AS IS'
  AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
  IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
  ARE DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> BE LIABLE FOR ANY
  DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
  (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
  LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
  ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
  (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
  THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/

/**
 *
 * @param {unknown} node
 * @returns {boolean}
 */
function isExpression (node) {
  if (node === null || typeof node !== 'object') {
    return false;
  }
  switch ('type' in node && node.type) {
  case 'ArrayExpression':
  case 'AssignmentExpression':
  case 'BinaryExpression':
  case 'CallExpression':
  case 'ConditionalExpression':
  case 'FunctionExpression':
  case 'Identifier':
  case 'Literal':
  case 'LogicalExpression':
  case 'MemberExpression':
  case 'NewExpression':
  case 'ObjectExpression':
  case 'SequenceExpression':
  case 'ThisExpression':
  case 'UnaryExpression':
  case 'UpdateExpression':
    return true;
  default:
    return false;
  }
}

/**
 *
 * @param {unknown} node
 * @returns {boolean}
 */
function isIterationStatement (node) {
  if (node === null || typeof node !== 'object') {
    return false;
  }
  switch ('type' in node && node.type) {
  case 'DoWhileStatement':
  case 'ForInStatement':
  case 'ForStatement':
  case 'WhileStatement':
    return true;
  default:
    return false;
  }
}

/**
 *
 * @param {unknown} node
 * @returns {boolean}
 */
function isStatement (node) {
  if (node === null || typeof node !== 'object') {
    return false;
  }
  switch ('type' in node && node.type) {
  case 'BlockStatement':
  case 'BreakStatement':
  case 'ContinueStatement':
  case 'DebuggerStatement':
  case 'DoWhileStatement':
  case 'EmptyStatement':
  case 'ExpressionStatement':
  case 'ForInStatement':
  case 'ForStatement':
  case 'IfStatement':
  case 'LabeledStatement':
  case 'ReturnStatement':
  case 'SwitchStatement':
  case 'ThrowStatement':
  case 'TryStatement':
  case 'VariableDeclaration':
  case 'WhileStatement':
  case 'WithStatement':
    return true;
  default:
    return false;
  }
}

/**
 *
 * @param {unknown} node
 * @returns {boolean}
 */
function isSourceElement (node) {
  return isStatement(node) || (
    node !== null && typeof node === 'object' && 'type' in node && node.type === 'FunctionDeclaration'
  );
}

/**
 *
 * @param {import('estree').Node} node
 * @returns {import('estree').Statement|null}
 */
function trailingStatement (node) {
  switch (node.type) {
  case 'IfStatement':
    if (node.alternate !== null && node.alternate !== undefined) {
      return node.alternate;
    }
    return node.consequent;

  case 'LabeledStatement':
  case 'ForStatement':
  case 'ForInStatement':
  case 'WhileStatement':
  case 'WithStatement':
    return node.body;
  default:
    return null;
  }
}

/**
 *
 * @param {import('estree').Node} node
 * @returns {boolean}
 */
function isProblematicIfStatement (node) {
  if (node.type !== 'IfStatement') {
    return false;
  }
  if (node.alternate === null || node.alternate === undefined) {
    return false;
  }
  let current = node.consequent;
  do {
    if (current.type === 'IfStatement') {
      if (current.alternate === null || current.alternate === undefined) {
        return true;
      }
    }
    current = /** @type {import('estree').Statement} */ (trailingStatement(current));
  } while (current);

  return false;
}

export {
  isExpression,
  isStatement,
  isIterationStatement,
  isSourceElement,
  isProblematicIfStatement,

  trailingStatement
};

/* vim: set sw=4 ts=4 et tw=80 : */

module.exports=(field,register,reset,next)=>`  ${field('email','Email','you@example.com','autocomplete="username" maxlength="254"')}
  ${reset?'':field('password','Password',register?'At least 12 characters':'Enter your password',register?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"')}
  ${register?field('confirm','Confirm password','Repeat your password','autocomplete="new-password"'):reset?'':`<div class="row"><label class="remember"><input type="checkbox" id="remember" name="remember">Remember me</label><a class="forgot" href="/?action=reset&amp;next=${next}">Forgot password?</a></div>`}
`;

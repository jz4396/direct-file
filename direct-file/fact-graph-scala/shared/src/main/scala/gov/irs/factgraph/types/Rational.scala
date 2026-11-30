package gov.irs.factgraph.types

import scala.util.matching.Regex
import gov.irs.factgraph.util.Math
import scala.scalajs.js.annotation.{JSExportTopLevel, JSExport, JSExportAll}
import upickle.default.ReadWriter

@JSExportTopLevel("Rational")
final case class Rational(private val n: Int, private val d: Int) derives ReadWriter:
  import Rational.RationalIsFractional._

  def numerator: Int = n
  def denominator: Int = d

  def reciprocal: Rational = n match
    case 0 => throw new ArithmeticException("reciprocal of zero")
    case _ => Rational(d, n)

  def simplify: Rational =
    val divisor = Math.gcd(n, d) * (if (d < 0) -1 else 1)

    Rational(n / divisor, d / divisor)

  def +(that: Rational): Rational = plus(this, that)
  def -(that: Rational): Rational = minus(this, that)
  def *(that: Rational): Rational = times(this, that)
  def /(that: Rational): Rational = div(this, that)

  def <(that: Rational): Boolean = lt(this, that)
  def >(that: Rational): Boolean = gt(this, that)
  def <=(that: Rational): Boolean = lteq(this, that)
  def >=(that: Rational): Boolean = gteq(this, that)

  override def toString: String = f"$n%d/$d%d"

given Conversion[Int, Rational] = Rational(_)

object Rational:
  private val Pattern: Regex = """^(-?\d+)/(-?\d+)$""".r

  private def toIntExact(value: Long): Int =
    if value < Int.MinValue.toLong || value > Int.MaxValue.toLong then throw new ArithmeticException("integer overflow")
    else value.toInt

  private def negateExact(value: Long): Long =
    if value == Long.MinValue then throw new ArithmeticException("integer overflow")
    else -value

  private def absLong(value: Long): Long =
    if value < 0 then negateExact(value) else value

  @annotation.tailrec
  private def gcdLong(a: Long, b: Long): Long =
    if a == 0 then b else gcdLong(b % a, a)

  /** A simplified rational. Products of `Int` numerators and denominators are computed in `Long`, then reduced, so a
    * denominator such as `10000 * 500000` cannot wrap. The reduced numerator and denominator must still fit in `Int`;
    * otherwise this throws.
    */
  private def reduced(numerator: Long, denominator: Long): Rational =
    if denominator == 0 then throw new IllegalArgumentException("denominator cannot be zero")
    val divisor = gcdLong(absLong(numerator), absLong(denominator))
    var n = numerator / divisor
    var d = denominator / divisor
    if d < 0 then
      n = negateExact(n)
      d = negateExact(d)
    Rational(toIntExact(n), toIntExact(d))

  @JSExportTopLevel("RationalFactory")
  def apply(n: Int, d: Int): Rational = d match
    case 0 => throw new IllegalArgumentException("denominator cannot be zero")
    case _ => new Rational(n, d)

  @JSExportTopLevel("RationalFactory")
  def apply(i: Int): Rational = new Rational(i, 1)

  @JSExportTopLevel("RationalFactory")
  def apply(str: String): Rational =
    Numeric[Rational].parseString(str) match
      case Some(x) => x
      case None =>
        throw new NumberFormatException(s"""For input string: "$str"""")

  implicit object RationalIsFractional extends Fractional[Rational]:
    def compare(x: Rational, y: Rational): Int =
      val left = x.n.toLong * y.d.toLong
      val right = y.n.toLong * x.d.toLong
      if left < right then -1 else if left > right then 1 else 0

    def fromInt(x: Int): Rational = Rational(x)

    def minus(x: Rational, y: Rational): Rational =
      if x.d == y.d then Rational(toIntExact(x.n.toLong - y.n.toLong), x.d)
      else
        reduced(
          x.n.toLong * y.d.toLong - y.n.toLong * x.d.toLong,
          x.d.toLong * y.d.toLong,
        )

    def negate(x: Rational): Rational = Rational(toIntExact(-(x.n.toLong)), x.d)

    def plus(x: Rational, y: Rational): Rational =
      if x.d == y.d then Rational(toIntExact(x.n.toLong + y.n.toLong), x.d)
      else
        reduced(
          x.n.toLong * y.d.toLong + y.n.toLong * x.d.toLong,
          x.d.toLong * y.d.toLong,
        )

    def times(x: Rational, y: Rational): Rational =
      reduced(x.n.toLong * y.n.toLong, x.d.toLong * y.d.toLong)

    def div(x: Rational, y: Rational): Rational =
      if y.n == 0 then throw new ArithmeticException("divide by zero")
      else reduced(x.n.toLong * y.d.toLong, x.d.toLong * y.n.toLong)

    def parseString(str: String): Option[Rational] =
      Pattern.findFirstMatchIn(str) match
        case Some(m) => Some(Rational(m.group(1).toInt, m.group(2).toInt))
        case None    => None

    override def toDouble(x: Rational): Double =
      throw new UnsupportedOperationException(
        "toDouble might result in a loss of precision",
      )
    override def toFloat(x: Rational): Float =
      throw new UnsupportedOperationException(
        "toFloat might result in a loss of precision",
      )
    override def toInt(x: Rational): Int =
      throw new UnsupportedOperationException(
        "toInt might result in a loss of precision",
      )
    override def toLong(x: Rational): Long =
      throw new UnsupportedOperationException(
        "toLong might result in a loss of precision",
      )
